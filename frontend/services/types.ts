export type AgentStat = {
  name: string;
  abbreviation: string;
  winRate: number;
};

export type SquadUser = {
  id: string;
  username: string;
  email: string;
  gamerTag: string | null;
  avatarUrl: string | null;
  bannerUrl: string | null;
  universityOrg: string | null;
  bioSubtitle: string | null;
  discordHandle: string | null;
  isVerified: boolean;
  onboardingCompleted: boolean;
  preferredRealms: string[];
  micAvailable: boolean;
  pingMs: number;
  rankTier: string | null;
  rankRr: number;
  peakRank: string | null;
  winRate: number;
  kdRatio: number;
  headshotPct: number;
  primaryRole: string | null;
  agentStats: AgentStat[];
  trustScore: number;
  endorsements: string[];
  isOnline: boolean;
  lastActiveAt: string;
  createdAt: string;
};

export type LobbyMember = {
  id: string;
  userId: string;
  roleLabel: string | null;
  isReady: boolean;
  joinedAt: string;
  user: SquadUser;
};

export type MessageSender = {
  id: string;
  username: string;
  avatarUrl?: string | null;
  rankTier?: string | null;
};

export type SquadMessage = {
  id: string;
  messageType: "USER" | "SYSTEM";
  content: string;
  createdAt: string;
  sender: MessageSender | null;
};

export type LobbyStatus = "OPEN" | "FULL" | "IN_GAME" | "DISSOLVED";

export type Lobby = {
  id: string;
  squadCode: string;
  hostId: string;
  title: string;
  gameRealm: string;
  tagBadge: string | null;
  requiredRank: string | null;
  maxSlots: number;
  micRequired: boolean;
  isCompetitive: boolean;
  autoDissolveMins: number;
  status: LobbyStatus;
  expiresAt: string;
  createdAt: string;
  members: LobbyMember[];
  playerCount: number;
  openSlots: number;
};

export type LobbyRoom = Lobby & {
  messages: SquadMessage[];
};

export type LobbyFeed = {
  lobbies: Lobby[];
  telemetry: {
    onlineGamers: number;
    openLobbies: number;
  };
};

export type MatchRecord = {
  id: string;
  mapName: string;
  agentName: string | null;
  mvpBadge: string | null;
  kdaString: string | null;
  result: "VICTORY" | "DEFEAT";
  scoreString: string | null;
  playedAt: string;
};

export type PlayerProfile = {
  user: SquadUser;
  matchHistory: MatchRecord[];
};

export type AuthSession = {
  token: string;
  user: SquadUser;
};

export type OnboardingInput = {
  preferredRealms: string[];
  gamerTag?: string;
  rankTier?: string;
  primaryRole?: string;
  micAvailable?: boolean;
  discordHandle?: string;
};

export type CreateLobbyInput = {
  title: string;
  gameRealm: string;
  slotsToFill: number;
  requiredRank?: string;
  hostRoleLabel?: string;
  autoDissolveMins: number;
  micRequired: boolean;
  isCompetitive: boolean;
};
