import { boolean, integer, jsonb, pgTable, real, text, timestamp, unique, uuid } from "drizzle-orm/pg-core";

export const lobbyStatusValues = ["OPEN", "FULL", "IN_GAME", "DISSOLVED"] as const;
export const messageTypeValues = ["USER", "SYSTEM"] as const;
export const matchResultValues = ["VICTORY", "DEFEAT"] as const;

export type LobbyStatus = (typeof lobbyStatusValues)[number];
export type MessageType = (typeof messageTypeValues)[number];
export type MatchResult = (typeof matchResultValues)[number];

export type AgentStat = {
  name: string;
  abbreviation: string;
  winRate: number;
};

export const users = pgTable("users", {
  id: uuid("id").primaryKey().defaultRandom(),
  username: text("username").notNull().unique(),
  email: text("email").notNull().unique(),
  passwordHash: text("password_hash").notNull(),
  gamerTag: text("gamer_tag"),
  avatarUrl: text("avatar_url"),
  bannerUrl: text("banner_url"),
  universityOrg: text("university_org"),
  bioSubtitle: text("bio_subtitle"),
  discordHandle: text("discord_handle"),
  isVerified: boolean("is_verified").notNull().default(true),
  onboardingCompleted: boolean("onboarding_completed").notNull().default(false),
  preferredRealms: jsonb("preferred_realms").$type<string[]>().notNull().default([]),
  micAvailable: boolean("mic_available").notNull().default(true),
  pingMs: integer("ping_ms").notNull().default(24),
  rankTier: text("rank_tier"),
  rankRr: integer("rank_rr").notNull().default(0),
  peakRank: text("peak_rank"),
  winRate: real("win_rate").notNull().default(0),
  kdRatio: real("kd_ratio").notNull().default(0),
  headshotPct: real("headshot_pct").notNull().default(0),
  primaryRole: text("primary_role"),
  agentStats: jsonb("agent_stats").$type<AgentStat[]>().notNull().default([]),
  trustScore: integer("trust_score").notNull().default(98),
  endorsements: jsonb("endorsements").$type<string[]>().notNull().default([]),
  isOnline: boolean("is_online").notNull().default(false),
  lastActiveAt: timestamp("last_active_at", { withTimezone: true }).notNull().defaultNow(),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
});

export const lobbies = pgTable("lobbies", {
  id: uuid("id").primaryKey().defaultRandom(),
  squadCode: text("squad_code").notNull().unique(),
  hostId: uuid("host_id")
    .notNull()
    .references(() => users.id, { onDelete: "cascade" }),
  title: text("title").notNull(),
  gameRealm: text("game_realm").notNull(),
  tagBadge: text("tag_badge"),
  requiredRank: text("required_rank"),
  maxSlots: integer("max_slots").notNull().default(4),
  micRequired: boolean("mic_required").notNull().default(false),
  isCompetitive: boolean("is_competitive").notNull().default(false),
  autoDissolveMins: integer("auto_dissolve_mins").notNull().default(30),
  status: text("status", { enum: lobbyStatusValues }).notNull().default("OPEN"),
  expiresAt: timestamp("expires_at", { withTimezone: true }).notNull(),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
});

export const lobbyMembers = pgTable(
  "lobby_members",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    lobbyId: uuid("lobby_id")
      .notNull()
      .references(() => lobbies.id, { onDelete: "cascade" }),
    userId: uuid("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    roleLabel: text("role_label"),
    isReady: boolean("is_ready").notNull().default(false),
    joinedAt: timestamp("joined_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (table) => [unique("lobby_members_lobby_user_unique").on(table.lobbyId, table.userId)],
);

export const squadMessages = pgTable("squad_messages", {
  id: uuid("id").primaryKey().defaultRandom(),
  lobbyId: uuid("lobby_id")
    .notNull()
    .references(() => lobbies.id, { onDelete: "cascade" }),
  senderId: uuid("sender_id").references(() => users.id, { onDelete: "set null" }),
  messageType: text("message_type", { enum: messageTypeValues }).notNull().default("USER"),
  content: text("content").notNull(),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
});

export const matchHistory = pgTable("match_history", {
  id: uuid("id").primaryKey().defaultRandom(),
  userId: uuid("user_id")
    .notNull()
    .references(() => users.id, { onDelete: "cascade" }),
  mapName: text("map_name").notNull(),
  agentName: text("agent_name"),
  mvpBadge: text("mvp_badge"),
  kdaString: text("kda_string"),
  result: text("result", { enum: matchResultValues }).notNull(),
  scoreString: text("score_string"),
  playedAt: timestamp("played_at", { withTimezone: true }).notNull().defaultNow(),
});
