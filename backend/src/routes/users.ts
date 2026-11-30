import { asc, desc, eq } from "drizzle-orm";
import { Router } from "express";
import { z } from "zod";
import { db } from "../db";
import { matchHistory, users } from "../db/schema";
import { asyncHandler } from "../lib/asyncHandler";
import { toPublicUser } from "../lib/serializers";
import { authMiddleware } from "../middleware/authMiddleware";

export const usersRouter = Router();

const onboardingSchema = z.object({
  preferredRealms: z.array(z.string().trim().min(2).max(40)).min(1),
  gamerTag: z.string().trim().max(20).optional(),
  rankTier: z.string().trim().max(60).optional(),
  primaryRole: z.string().trim().max(40).optional(),
  micAvailable: z.boolean().optional(),
  discordHandle: z.string().trim().max(60).optional(),
});

usersRouter.patch(
  "/onboarding",
  authMiddleware,
  asyncHandler(async (req, res) => {
    const parsed = onboardingSchema.safeParse(req.body);
    if (!parsed.success) {
      return res.status(400).json({ error: "INVALID_PAYLOAD", issues: parsed.error.flatten().fieldErrors });
    }

    const payload = parsed.data;
    const [updatedUser] = await db
      .update(users)
      .set({
        preferredRealms: payload.preferredRealms.map((realm) => realm.toUpperCase()),
        gamerTag: payload.gamerTag || null,
        rankTier: payload.rankTier || null,
        primaryRole: payload.primaryRole || null,
        micAvailable: payload.micAvailable ?? true,
        discordHandle: payload.discordHandle || null,
        onboardingCompleted: true,
        lastActiveAt: new Date(),
      })
      .where(eq(users.id, req.session!.userId))
      .returning();

    if (!updatedUser) {
      return res.status(404).json({ error: "USER_NOT_FOUND" });
    }

    return res.json({ user: toPublicUser(updatedUser) });
  }),
);

usersRouter.get(
  "/:id",
  asyncHandler(async (req, res) => {
    const [profile] = await db.select().from(users).where(eq(users.id, req.params.id)).limit(1);
    if (!profile) {
      return res.status(404).json({ error: "USER_NOT_FOUND" });
    }

    const recentMatches = await db
      .select()
      .from(matchHistory)
      .where(eq(matchHistory.userId, profile.id))
      .orderBy(desc(matchHistory.playedAt), asc(matchHistory.mapName))
      .limit(6);

    return res.json({ user: toPublicUser(profile), matchHistory: recentMatches });
  }),
);
