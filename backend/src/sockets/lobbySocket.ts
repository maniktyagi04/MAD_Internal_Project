import { and, eq, isNull } from "drizzle-orm";
import type { Server as HttpServer } from "node:http";
import { Server, type Socket } from "socket.io";
import { db } from "../db";
import { lobbies, lobbyMembers, squadMessages, users } from "../db/schema";
import { verifySessionToken, type SessionPayload } from "../middleware/authMiddleware";

let socketServer: Server | null = null;

export function getSocketServer(): Server {
  if (!socketServer) {
    throw new Error("Socket server has not been initialized yet");
  }
  return socketServer;
}

export function initializeSocketServer(httpServer: HttpServer): Server {
  const io = new Server(httpServer, {
    cors: { origin: "*", methods: ["GET", "POST"] },
  });

  io.use((socket, next) => {
    const rawToken = socket.handshake.auth?.token;
    const session = typeof rawToken === "string" ? verifySessionToken(rawToken) : null;
    if (!session) {
      return next(new Error("UNAUTHORIZED"));
    }
    socket.data.session = session;
    return next();
  });

  io.on("connection", (socket: Socket) => {
    const session = socket.data.session as SessionPayload;
    socket.join(`user:${session.userId}`);

    db.update(users).set({ isOnline: true, lastActiveAt: new Date() }).where(eq(users.id, session.userId)).catch(() => undefined);

    socket.on("room:join", async (payload: { lobbyId?: string }) => {
      if (!payload?.lobbyId) {
        return;
      }
      socket.join(`lobby:${payload.lobbyId}`);
      socket.emit("room:joined", { lobbyId: payload.lobbyId });
    });

    socket.on("room:leave", (payload: { lobbyId?: string }) => {
      if (!payload?.lobbyId) {
        return;
      }
      socket.leave(`lobby:${payload.lobbyId}`);
    });

    socket.on("chat:send", async (payload: { lobbyId?: string; content?: string }) => {
      const lobbyId = payload?.lobbyId;
      const content = payload?.content?.trim();
      if (!lobbyId || !content) {
        return;
      }

      const [membership] = await db
        .select({ id: lobbyMembers.id })
        .from(lobbyMembers)
        .where(and(eq(lobbyMembers.lobbyId, lobbyId), eq(lobbyMembers.userId, session.userId)))
        .limit(1);

      if (!membership) {
        socket.emit("chat:rejected", { lobbyId, reason: "NOT_IN_LOBBY" });
        return;
      }

      const [createdMessage] = await db
        .insert(squadMessages)
        .values({ lobbyId, senderId: session.userId, messageType: "USER", content: content.slice(0, 500) })
        .returning();

      const [sender] = await db.select().from(users).where(eq(users.id, session.userId)).limit(1);

      io.to(`lobby:${lobbyId}`).emit("chat:new_message", {
        id: createdMessage!.id,
        messageType: "USER",
        content: createdMessage!.content,
        createdAt: createdMessage!.createdAt,
        sender: sender
          ? {
              id: sender.id,
              username: sender.username,
              avatarUrl: sender.avatarUrl,
              rankTier: sender.rankTier,
            }
          : null,
      });
    });

    socket.on("lobby:launch_game", async (payload: { lobbyId?: string }) => {
      const lobbyId = payload?.lobbyId;
      if (!lobbyId) {
        return;
      }

      const [lobby] = await db.select().from(lobbies).where(eq(lobbies.id, lobbyId)).limit(1);
      if (!lobby || lobby.hostId !== session.userId) {
        socket.emit("lobby:launch_rejected", { lobbyId, reason: "HOST_ONLY" });
        return;
      }

      await db.update(lobbies).set({ status: "IN_GAME" }).where(eq(lobbies.id, lobbyId));
      await db.insert(squadMessages).values({
        lobbyId,
        senderId: null,
        messageType: "SYSTEM",
        content: "Match launched. Good luck, squad.",
      });

      io.to(`lobby:${lobbyId}`).emit("lobby:game_started", {
        lobbyId,
        mapName: "Ascent",
        launchedAt: new Date().toISOString(),
      });
    });

    socket.on("disconnect", async () => {
      const [activeSocket] = await io.fetchSockets().then((sockets) => sockets.filter((item) => item.data.session?.userId === session.userId));
      if (activeSocket) {
        return;
      }
      db.update(users).set({ isOnline: false, lastActiveAt: new Date() }).where(eq(users.id, session.userId)).catch(() => undefined);
    });
  });

  socketServer = io;
  return io;
}

export async function markStaleOnlineUsersOffline(): Promise<void> {
  await db.update(users).set({ isOnline: false }).where(isNull(users.lastActiveAt));
}
