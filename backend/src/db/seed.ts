import bcrypt from "bcryptjs";
import { pool, db } from "./index";
import { lobbies, lobbyMembers, matchHistory, squadMessages, users } from "./schema";

const DEMO_PASSWORD = "SquadUp123!";

const minutesAgo = (minutes: number) => new Date(Date.now() - minutes * 60_000);
const minutesFromNow = (minutes: number) => new Date(Date.now() + minutes * 60_000);

async function seed() {
  const passwordHash = await bcrypt.hash(DEMO_PASSWORD, 10);

  await db.delete(squadMessages);
  await db.delete(lobbyMembers);
  await db.delete(matchHistory);
  await db.delete(lobbies);
  await db.delete(users);

  const seededUsers = await db
    .insert(users)
    .values([
      {
        username: "KAI_VALO",
        email: "kai@squadup.gg",
        passwordHash,
        gamerTag: "#NA1",
        universityOrg: "UC Berkeley Esports",
        bioSubtitle: "Primary Entry Fragger • Cal Gaming Club VP",
        discordHandle: "kai_choy#4412",
        isVerified: true,
        onboardingCompleted: true,
        preferredRealms: ["VALORANT", "HACKATHON"],
        micAvailable: true,
        pingMs: 18,
        rankTier: "Ascendant 2",
        rankRr: 74,
        peakRank: "Immortal 1",
        winRate: 68.4,
        kdRatio: 1.38,
        headshotPct: 27.5,
        primaryRole: "Duelist",
        agentStats: [
          { name: "Jett", abbreviation: "JT", winRate: 62 },
          { name: "Reyna", abbreviation: "RY", winRate: 71 },
        ],
        trustScore: 98,
        endorsements: ["Great Comms", "Non-Toxic", "Clutch Player", "Never AFK"],
        isOnline: true,
        lastActiveAt: minutesAgo(3),
      },
      {
        username: "ViperQueen",
        email: "viper@squadup.gg",
        passwordHash,
        gamerTag: "#EUW",
        universityOrg: "UC Berkeley Esports",
        bioSubtitle: "Smoke specialist • Control the map, control the round.",
        discordHandle: "viperqueen#2210",
        isVerified: true,
        onboardingCompleted: true,
        preferredRealms: ["VALORANT"],
        micAvailable: true,
        pingMs: 24,
        rankTier: "Immortal 1",
        rankRr: 42,
        peakRank: "Immortal 2",
        winRate: 61.2,
        kdRatio: 1.14,
        headshotPct: 22.8,
        primaryRole: "Controller",
        agentStats: [
          { name: "Viper", abbreviation: "VP", winRate: 66 },
          { name: "Omen", abbreviation: "OM", winRate: 58 },
        ],
        trustScore: 96,
        endorsements: ["Great Comms", "Non-Toxic", "Always On Time"],
        isOnline: true,
        lastActiveAt: minutesAgo(1),
      },
      {
        username: "ShadowStrike",
        email: "shadow@squadup.gg",
        passwordHash,
        gamerTag: "#IND",
        universityOrg: "Stanford Esports Collective",
        bioSubtitle: "Initiator main. I open the site, you close it.",
        discordHandle: "shadowstrike#0901",
        isVerified: false,
        onboardingCompleted: true,
        preferredRealms: ["VALORANT", "BGMI"],
        micAvailable: true,
        pingMs: 32,
        rankTier: "Diamond 3",
        rankRr: 58,
        peakRank: "Ascendant 1",
        winRate: 57.9,
        kdRatio: 1.05,
        headshotPct: 24.2,
        primaryRole: "Initiator",
        agentStats: [{ name: "Sova", abbreviation: "SV", winRate: 59 }],
        trustScore: 94,
        endorsements: ["Clutch Player", "Non-Toxic"],
        isOnline: true,
        lastActiveAt: minutesAgo(6),
      },
      {
        username: "NovaByte",
        email: "nova@squadup.gg",
        passwordHash,
        gamerTag: "#FF",
        universityOrg: "SJSU Mobile Esports",
        bioSubtitle: "BR grind never stops. Callouts always on.",
        discordHandle: "novabyte#7788",
        isVerified: true,
        onboardingCompleted: true,
        preferredRealms: ["FREE FIRE", "BGMI"],
        micAvailable: true,
        pingMs: 28,
        rankTier: "Grandmaster",
        rankRr: 88,
        peakRank: "Conqueror",
        winRate: 63.5,
        kdRatio: 2.41,
        headshotPct: 31.2,
        primaryRole: "IGL / Rusher",
        agentStats: [{ name: "Chrono", abbreviation: "CH", winRate: 64 }],
        trustScore: 92,
        endorsements: ["Never AFK", "Great Comms"],
        isOnline: true,
        lastActiveAt: minutesAgo(9),
      },
      {
        username: "PixelRonin",
        email: "pixel@squadup.gg",
        passwordHash,
        gamerTag: "#DEV",
        universityOrg: "Cal Hacks Collective",
        bioSubtitle: "Full-stack builder shipping 36h sprint MVPs.",
        discordHandle: "pixelronin#1104",
        isVerified: true,
        onboardingCompleted: true,
        preferredRealms: ["HACKATHON"],
        micAvailable: true,
        pingMs: 16,
        rankTier: "Open / Unranked",
        rankRr: 0,
        peakRank: "Finalist",
        winRate: 71.4,
        kdRatio: 0,
        headshotPct: 0,
        primaryRole: "Full-Stack Builder",
        agentStats: [{ name: "Next.js", abbreviation: "NX", winRate: 74 }],
        trustScore: 99,
        endorsements: ["Great Comms", "Ships Fast"],
        isOnline: true,
        lastActiveAt: minutesAgo(4),
      },
    ])
    .returning();

  const userByUsername = new Map(seededUsers.map((user) => [user.username, user]));
  const kai = userByUsername.get("KAI_VALO")!;
  const viper = userByUsername.get("ViperQueen")!;
  const shadow = userByUsername.get("ShadowStrike")!;
  const nova = userByUsername.get("NovaByte")!;
  const pixel = userByUsername.get("PixelRonin")!;

  const seededLobbies = await db
    .insert(lobbies)
    .values([
      {
        squadCode: "#SQ-8821",
        hostId: kai.id,
        title: "Need 2 rusher for Rank Push (Diamond+)",
        gameRealm: "VALORANT",
        tagBadge: "Mic Req",
        requiredRank: "Diamond / Ascendant",
        maxSlots: 4,
        micRequired: true,
        isCompetitive: true,
        autoDissolveMins: 30,
        status: "OPEN",
        expiresAt: minutesFromNow(24),
        createdAt: minutesAgo(6),
      },
      {
        squadCode: "#SQ-4417",
        hostId: pixel.id,
        title: "Web3 Dev + UI Designer for 36h Sprint",
        gameRealm: "HACKATHON",
        tagBadge: "Prize Pool $5K",
        requiredRank: "Open / Unranked",
        maxSlots: 4,
        micRequired: false,
        isCompetitive: false,
        autoDissolveMins: 120,
        status: "OPEN",
        expiresAt: minutesFromNow(48),
        createdAt: minutesAgo(14),
      },
      {
        squadCode: "#SQ-6653",
        hostId: nova.id,
        title: "Squad Ranked BR Grandmaster Grind",
        gameRealm: "FREE FIRE",
        tagBadge: "Discord Voice",
        requiredRank: "Grandmaster / Conqueror",
        maxSlots: 4,
        micRequired: true,
        isCompetitive: true,
        autoDissolveMins: 60,
        status: "OPEN",
        expiresAt: minutesFromNow(40),
        createdAt: minutesAgo(21),
      },
      {
        squadCode: "#SQ-7734",
        hostId: shadow.id,
        title: "Classic Erangel Bootcamp Drop - Serious Only",
        gameRealm: "BGMI",
        tagBadge: "Serious Only",
        requiredRank: "Platinum / Emerald",
        maxSlots: 4,
        micRequired: true,
        isCompetitive: true,
        autoDissolveMins: 15,
        status: "OPEN",
        expiresAt: minutesFromNow(30),
        createdAt: minutesAgo(28),
      },
    ])
    .returning();

  const lobbyByCode = new Map(seededLobbies.map((lobby) => [lobby.squadCode, lobby]));
  const valorantLobby = lobbyByCode.get("#SQ-8821")!;
  const hackathonLobby = lobbyByCode.get("#SQ-4417")!;
  const freeFireLobby = lobbyByCode.get("#SQ-6653")!;
  const bgmiLobby = lobbyByCode.get("#SQ-7734")!;

  const memberRows = [
    { lobbyId: valorantLobby.id, userId: kai.id, roleLabel: "Duelist", isReady: true, joinedAt: minutesAgo(6) },
    { lobbyId: valorantLobby.id, userId: viper.id, roleLabel: "Controller", isReady: true, joinedAt: minutesAgo(5) },
    { lobbyId: valorantLobby.id, userId: shadow.id, roleLabel: "Initiator", isReady: false, joinedAt: minutesAgo(3) },
    { lobbyId: hackathonLobby.id, userId: pixel.id, roleLabel: "Full-Stack Builder", isReady: true, joinedAt: minutesAgo(14) },
    { lobbyId: hackathonLobby.id, userId: kai.id, roleLabel: "Designer", isReady: true, joinedAt: minutesAgo(12) },
    { lobbyId: hackathonLobby.id, userId: viper.id, roleLabel: "Researcher", isReady: true, joinedAt: minutesAgo(10) },
    { lobbyId: freeFireLobby.id, userId: nova.id, roleLabel: "IGL / Rusher", isReady: true, joinedAt: minutesAgo(21) },
    { lobbyId: freeFireLobby.id, userId: shadow.id, roleLabel: "Support", isReady: true, joinedAt: minutesAgo(18) },
    { lobbyId: freeFireLobby.id, userId: viper.id, roleLabel: "Sniper", isReady: false, joinedAt: minutesAgo(16) },
    { lobbyId: bgmiLobby.id, userId: shadow.id, roleLabel: "IGL / Rusher", isReady: true, joinedAt: minutesAgo(28) },
  ];

  await db.insert(lobbyMembers).values(memberRows);

  await db.insert(squadMessages).values([
    {
      lobbyId: valorantLobby.id,
      senderId: kai.id,
      messageType: "USER",
      content: "Hey team, join discord voice or enable in-game coms!",
      createdAt: minutesAgo(2),
    },
    {
      lobbyId: valorantLobby.id,
      senderId: viper.id,
      messageType: "USER",
      content: "Ready! Going smokes on Ascent.",
      createdAt: minutesAgo(1),
    },
    {
      lobbyId: valorantLobby.id,
      senderId: null,
      messageType: "SYSTEM",
      content: "ShadowStrike joined the squad room.",
      createdAt: minutesAgo(1),
    },
    {
      lobbyId: hackathonLobby.id,
      senderId: pixel.id,
      messageType: "USER",
      content: "Repo is up, dropping the Figma link in ten.",
      createdAt: minutesAgo(9),
    },
    {
      lobbyId: freeFireLobby.id,
      senderId: nova.id,
      messageType: "USER",
      content: "Push zone edge next circle, stick together.",
      createdAt: minutesAgo(7),
    },
  ]);

  await db.insert(matchHistory).values([
    {
      userId: kai.id,
      mapName: "Ascent",
      agentName: "Jett",
      mvpBadge: "MATCH MVP",
      kdaString: "24 / 11 / 6",
      result: "VICTORY",
      scoreString: "13 - 9",
      playedAt: minutesAgo(180),
    },
    {
      userId: kai.id,
      mapName: "Bind",
      agentName: "Reyna",
      mvpBadge: "TEAM MVP",
      kdaString: "21 / 14 / 3",
      result: "DEFEAT",
      scoreString: "11 - 13",
      playedAt: minutesAgo(420),
    },
    {
      userId: kai.id,
      mapName: "Haven",
      agentName: "Jett",
      mvpBadge: null,
      kdaString: "18 / 9 / 8",
      result: "VICTORY",
      scoreString: "13 - 6",
      playedAt: minutesAgo(760),
    },
  ]);

  console.log(`Seeded ${seededUsers.length} gamers, ${seededLobbies.length} lobbies and ${memberRows.length} squad memberships.`);
  console.log(`Demo login: kai@squadup.gg / ${DEMO_PASSWORD}`);
}

seed()
  .then(async () => {
    await pool.end();
    process.exit(0);
  })
  .catch(async (error) => {
    console.error(error);
    await pool.end();
    process.exit(1);
  });
