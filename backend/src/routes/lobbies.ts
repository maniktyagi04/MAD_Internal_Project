import { and, asc, count, desc, eq, ilike, inArray, ne, or } from "drizzle-orm";
import { Router } from "express";
import { z } from "zod";
import { db } from "../db";
import { lobbies, lobbyMembers, squadMessages, users } from "../db/schema";
import { asyncHandler } from "../lib/asyncHandler";
import { toPublicUser, type PublicUser } from "../lib/serializers";
import { generateSquadCode } from "../lib/squadCode";
import { authMiddleware } from "../middleware/authMiddleware";
import { getSocketServer } from "../sockets/lobbySocket";

export const lobbiesRouter = Router();

export type LobbyMemberView = {
  id: string;
  userId: string;
  roleLabel: string | null;
  isReady: boolean;
  joinedAt: Date;
  user: PublicUser;
};

const createLobbySchema = z.object({
  title: z.string().trim().min(4).max(60),
  gameRealm: z.string().trim().min(2).max(40),
  slotsToFill: z.number().int().min(1).max(4).default(2),
  requiredRank: z.string().trim().max(80).optional(),
  hostRoleLabel: z.string().trim().max(40).optional(),
  tagBadge: z.string().trim().max(40).optional(),
  autoDissolveMins: z.number().int().min(5).max(240).default(30),
  micRequired: z.boolean().default(false),
  isCompetitive: z.boolean().default(false),
});

async function loadMembersByLobby(lobbyIds: string[]) {
  const grouped = new Map<string, LobbyMemberView[]>();
  if (lobbyIds.length === 0) {
    return grouped;
  }

  const rows = await db
    .select({ member: lobbyMembers, user: users })
    .from(lobbyMembers)
    .innerJoin(users, eq(lobbyMembers.userId, users.id))
    .where(inArray(lobbyMembers.lobbyId, lobbyIds))
    .orderBy(asc(lobbyMembers.joinedAt));

  for (const row of rows) {
    const members = grouped.get(row.member.lobbyId) ?? [];
    members.push({
      id: row.member.id,
      userId: row.member.userId,
      roleLabel: row.member.roleLabel,
      isReady: row.member.isReady,
      joinedAt: row.member.joinedAt,
      user: toPublicUser(row.user),
    });
    grouped.set(row.member.lobbyId, members);
  }

  return grouped;
}

async function buildLobbyPayload(lobbyId: string) {
  const [lobby] = await db.select().from(lobbies).where(eq(lobbies.id, lobbyId)).limit(1);
  if (!lobby) {
    return null;
  }

  const members = (await loadMembersByLobby([lobbyId])).get(lobbyId) ?? [];
  const messages = await db
    .select({ message: squadMessages, sender: users })
    .from(squadMessages)
    .leftJoin(users, eq(squadMessages.senderId, users.id))
    .where(eq(squadMessages.lobbyId, lobbyId))
    .orderBy(asc(squadMessages.createdAt));

  return {
    ...lobby,
    members,
    playerCount: members.length,
    openSlots: Math.max(lobby.maxSlots - members.length, 0),
    messages: messages.map((row) => ({
      id: row.message.id,
      messageType: row.message.messageType,
      content: row.message.content,
      createdAt: row.message.createdAt,
      sender: row.sender ? toPublicUser(row.sender) : null,
    })),
  };
}

lobbiesRouter.get(
  "/",
  asyncHandler(async (req, res) => {
    const category = typeof req.query.category === "string" ? req.query.category.toUpperCase() : "ALL";
    const search = typeof req.query.search === "string" ? req.query.search.trim() : "";
    const micOnly = req.query.mic === "true";
    const rankedOnly = req.query.ranked === "true";

    const filters = [ne(lobbies.status, "DISSOLVED")];

    if (category !== "ALL") {
      filters.push(eq(lobbies.gameRealm, category));
    }
    if (search.length > 0) {
      const pattern = `%${search}%`;
      const searchFilter = or(ilike(lobbies.title, pattern), ilike(lobbies.gameRealm, pattern), ilike(lobbies.requiredRank, pattern));
      if (searchFilter) {
        filters.push(searchFilter);
      }
    }
    if (micOnly) {
      filters.push(eq(lobbies.micRequired, true));
    }
    if (rankedOnly) {
      filters.push(eq(lobbies.isCompetitive, true));
    }

    const lobbyRows = await db
      .select()
      .from(lobbies)
      .where(and(...filters))
      .orderBy(desc(lobbies.createdAt))
      .limit(60);

    const membersByLobby = await loadMembersByLobby(lobbyRows.map((row) => row.id));
    const feed = lobbyRows.map((lobby) => {
      const members = membersByLobby.get(lobby.id) ?? [];
      return {
        ...lobby,
        members,
        playerCount: members.length,
        openSlots: Math.max(lobby.maxSlots - members.length, 0),
      };
    });

    const [onlineResult] = await db.select({ value: count() }).from(users).where(eq(users.isOnline, true));

    res.json({
      lobbies: feed,
      telemetry: {
        onlineGamers: Number(onlineResult?.value ?? 0),
        openLobbies: feed.filter((lobby) => lobby.status === "OPEN").length,
      },
    });
  }),
);

lobbiesRouter.post(
  "/",
  authMiddleware,
  asyncHandler(async (req, res) => {
    const parsed = createLobbySchema.safeParse(req.body);
    if (!parsed.success) {
      return res.status(400).json({ error: "INVALID_PAYLOAD", issues: parsed.error.flatten().fieldErrors });
    }

    const session = req.session!;
    const [host] = await db.select().from(users).where(eq(users.id, session.userId)).limit(1);
    if (!host) {
      return res.status(401).json({ error: "UNAUTHORIZED", message: "Session user no longer exists." });
    }

    const payload = parsed.data;
    const expiresAt = new Date(Date.now() + payload.autoDissolveMins * 60_000);
    const squadCode = await generateSquadCode();

    const [createdLobby] = await db
      .insert(lobbies)
      .values({
        squadCode,
        hostId: host.id,
        title: payload.title,
        gameRealm: payload.gameRealm.toUpperCase(),
        tagBadge: payload.tagBadge ?? null,
        requiredRank: payload.requiredRank ?? null,
        maxSlots: payload.slotsToFill + 1,
        micRequired: payload.micRequired,
        isCompetitive: payload.isCompetitive,
        autoDissolveMins: payload.autoDissolveMins,
        status: "OPEN",
        expiresAt,
      })
      .returning();

    if (!createdLobby) {
      return res.status(500).json({ error: "LOBBY_CREATE_FAILED" });
    }

    await db.insert(lobbyMembers).values({
      lobbyId: createdLobby.id,
      userId: host.id,
      roleLabel: payload.hostRoleLabel ?? host.primaryRole ?? "Host",
      isReady: true,
    });

    await db.insert(squadMessages).values({
      lobbyId: createdLobby.id,
      senderId: null,
      messageType: "SYSTEM",
      content: `${host.username} opened the squad room. Invite code ${squadCode}.`,
    });

    const lobbyPayload = await buildLobbyPayload(createdLobby.id);
    getSocketServer().emit("lobby:created", lobbyPayload);

    return res.status(201).json({ lobby: lobbyPayload });
  }),
);

lobbiesRouter.get(
  "/:id",
  asyncHandler(async (req, res) => {
    const payload = await buildLobbyPayload(req.params.id);
    if (!payload) {
      return res.status(404).json({ error: "LOBBY_NOT_FOUND" });
    }
    return res.json({ lobby: payload });
  }),
);

lobbiesRouter.post(
  "/:id/join",
  authMiddleware,
  asyncHandler(async (req, res) => {
    const session = req.session!;
    const [lobby] = await db.select().from(lobbies).where(eq(lobbies.id, req.params.id)).limit(1);
    if (!lobby) {
      return res.status(404).json({ error: "LOBBY_NOT_FOUND" });
    }
    if (lobby.status === "DISSOLVED") {
      return res.status(410).json({ error: "LOBBY_DISSOLVED", message: "This lobby auto-dissolved." });
    }

    const [member] = await db.select().from(users).where(eq(users.id, session.userId)).limit(1);
    if (!member) {
      return res.status(401).json({ error: "UNAUTHORIZED" });
    }

    const existing = await db
      .select({ id: lobbyMembers.id })
      .from(lobbyMembers)
      .where(and(eq(lobbyMembers.lobbyId, lobby.id), eq(lobbyMembers.userId, member.id)))
      .limit(1);

    if (existing.length === 0) {
      const currentMembers = await db.select({ id: lobbyMembers.id }).from(lobbyMembers).where(eq(lobbyMembers.lobbyId, lobby.id));
      if (currentMembers.length >= lobby.maxSlots) {
        return res.status(409).json({ error: "LOBBY_FULL", message: "This squad is already full." });
      }

      await db.insert(lobbyMembers).values({
        lobbyId: lobby.id,
        userId: member.id,
        roleLabel: member.primaryRole ?? "Flex",
        isReady: false,
      });

      await db.insert(squadMessages).values({
        lobbyId: lobby.id,
        senderId: null,
        messageType: "SYSTEM",
        content: `${member.username} joined the squad room.`,
      });

      const nextCount = currentMembers.length + 1;
      if (nextCount >= lobby.maxSlots) {
        await db.update(lobbies).set({ status: "FULL" }).where(eq(lobbies.id, lobby.id));
      }
    }

    const payload = await buildLobbyPayload(lobby.id);
    getSocketServer().to(`lobby:${lobby.id}`).emit("lobby:updated", payload);

    return res.json({ lobby: payload });
  }),
);

lobbiesRouter.patch(
  "/:id/ready",
  authMiddleware,
  asyncHandler(async (req, res) => {
    const session = req.session!;
    const [record] = await db
      .select()
      .from(lobbyMembers)
      .where(and(eq(lobbyMembers.lobbyId, req.params.id), eq(lobbyMembers.userId, session.userId)))
      .limit(1);

    if (!record) {
      return res.status(404).json({ error: "NOT_IN_LOBBY", message: "Join the squad before readying up." });
    }

    const nextReadyState = typeof req.body?.isReady === "boolean" ? req.body.isReady : !record.isReady;
    await db.update(lobbyMembers).set({ isReady: nextReadyState }).where(eq(lobbyMembers.id, record.id));

    getSocketServer().emit("member:ready_changed", {
      lobbyId: req.params.id,
      userId: session.userId,
      isReady: nextReadyState,
    });

    const payload = await buildLobbyPayload(req.params.id);
    return res.json({ lobby: payload });
  }),
);
