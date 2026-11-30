import bcrypt from "bcryptjs";
import { eq, or } from "drizzle-orm";
import { Router } from "express";
import { z } from "zod";
import { db } from "../db";
import { users } from "../db/schema";
import { asyncHandler } from "../lib/asyncHandler";
import { toPublicUser } from "../lib/serializers";
import { authMiddleware, signSessionToken } from "../middleware/authMiddleware";

export const authRouter = Router();

const onboardingSchema = z.object({
  preferredRealms: z.array(z.string().trim().min(2).max(40)).min(1),
  gamerTag: z.string().trim().max(20).optional(),
  rankTier: z.string().trim().max(60).optional(),
  primaryRole: z.string().trim().max(40).optional(),
  micAvailable: z.boolean().optional(),
  discordHandle: z.string().trim().max(60).optional(),
});

const signupSchema = z.object({
  username: z.string().trim().min(3).max(24),
  email: z.string().trim().email(),
  password: z.string().min(8).max(72),
  universityOrg: z.string().trim().max(80).optional(),
  onboarding: onboardingSchema.optional(),
});

const loginSchema = z.object({
  email: z.string().trim().email(),
  password: z.string().min(1),
});

function normalizeUsername(username: string) {
  return username.trim().replace(/\s+/g, "_").toUpperCase();
}

authRouter.post(
  "/signup",
  asyncHandler(async (req, res) => {
    const parsed = signupSchema.safeParse(req.body);
    if (!parsed.success) {
      return res.status(400).json({ error: "INVALID_PAYLOAD", issues: parsed.error.flatten().fieldErrors });
    }

    const username = normalizeUsername(parsed.data.username);
    const email = parsed.data.email.toLowerCase();

    const [existing] = await db
      .select({ id: users.id, email: users.email, username: users.username })
      .from(users)
      .where(or(eq(users.email, email), eq(users.username, username)))
      .limit(1);

    if (existing) {
      const duplicateEmail = existing.email === email;
      return res.status(409).json({
        error: duplicateEmail ? "EMAIL_TAKEN" : "USERNAME_TAKEN",
        message: duplicateEmail ? "An account with this email already exists." : "That gamer handle is already claimed.",
      });
    }

    const passwordHash = await bcrypt.hash(parsed.data.password, 10);
    const onboarding = parsed.data.onboarding;

    const [createdUser] = await db
      .insert(users)
      .values({
        username,
        email,
        passwordHash,
        universityOrg: parsed.data.universityOrg?.trim() || null,
        gamerTag: onboarding?.gamerTag || null,
        rankTier: onboarding?.rankTier || null,
        primaryRole: onboarding?.primaryRole || null,
        micAvailable: onboarding?.micAvailable ?? true,
        discordHandle: onboarding?.discordHandle || null,
        preferredRealms: onboarding?.preferredRealms.map((realm) => realm.toUpperCase()) ?? [],
        bioSubtitle: "Fresh recruit looking for the squad.",
        onboardingCompleted: Boolean(onboarding),
        isOnline: true,
        lastActiveAt: new Date(),
        pingMs: 18 + Math.floor(Math.random() * 14),
      })
      .returning();

    if (!createdUser) {
      return res.status(500).json({ error: "USER_CREATE_FAILED" });
    }

    const token = signSessionToken({ userId: createdUser.id, username: createdUser.username });
    return res.status(201).json({ token, user: toPublicUser(createdUser) });
  }),
);

authRouter.post(
  "/login",
  asyncHandler(async (req, res) => {
    const parsed = loginSchema.safeParse(req.body);
    if (!parsed.success) {
      return res.status(400).json({ error: "INVALID_PAYLOAD", issues: parsed.error.flatten().fieldErrors });
    }

    const [account] = await db.select().from(users).where(eq(users.email, parsed.data.email.toLowerCase())).limit(1);
    if (!account) {
      return res.status(401).json({ error: "INVALID_CREDENTIALS", message: "Email or password is incorrect." });
    }

    const passwordMatches = await bcrypt.compare(parsed.data.password, account.passwordHash);
    if (!passwordMatches) {
      return res.status(401).json({ error: "INVALID_CREDENTIALS", message: "Email or password is incorrect." });
    }

    const [updatedAccount] = await db
      .update(users)
      .set({ isOnline: true, lastActiveAt: new Date() })
      .where(eq(users.id, account.id))
      .returning();

    const token = signSessionToken({ userId: updatedAccount!.id, username: updatedAccount!.username });
    return res.json({ token, user: toPublicUser(updatedAccount!) });
  }),
);

authRouter.get(
  "/me",
  authMiddleware,
  asyncHandler(async (req, res) => {
    const [account] = await db.select().from(users).where(eq(users.id, req.session!.userId)).limit(1);
    if (!account) {
      return res.status(401).json({ error: "UNAUTHORIZED", message: "Session user no longer exists." });
    }
    return res.json({ user: toPublicUser(account) });
  }),
);
