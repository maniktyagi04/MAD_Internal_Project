export type RealmKey = "FREE FIRE" | "VALORANT" | "BGMI" | "APEX LEGENDS" | "HACKATHON";

export type RealmConfig = {
  key: RealmKey;
  badgeColor: string;
  accentColor: string;
  tint: string;
  border: string;
  defaultOpenSlots: number;
  rankTiers: string[];
  quickTitles: string[];
  roleLabels: string[];
};

export const REALM_CONFIGS: Record<RealmKey, RealmConfig> = {
  "FREE FIRE": {
    key: "FREE FIRE",
    badgeColor: "#22C55E",
    accentColor: "#22C55E",
    tint: "rgba(34,197,94,0.12)",
    border: "rgba(34,197,94,0.45)",
    defaultOpenSlots: 3,
    rankTiers: ["Diamond / Platinum", "Heroic", "Elite Heroic", "Master", "Grandmaster (Top 300)"],
    quickTitles: [
      "Need 3 for Squad Ranked Push",
      "Heroic Grind — Mic On Only",
      "Clash Squad Rush, Fast Games",
    ],
    roleLabels: ["Rusher", "Sniper", "IGL / Strategist", "Support"],
  },
  VALORANT: {
    key: "VALORANT",
    badgeColor: "#EF4444",
    accentColor: "#EF4444",
    tint: "rgba(239,68,68,0.12)",
    border: "rgba(239,68,68,0.45)",
    defaultOpenSlots: 4,
    rankTiers: ["Gold / Platinum", "Diamond / Ascendant (High Elo)", "Immortal / Radiant", "Unrated / All Ranks"],
    quickTitles: [
      "Need 2 rusher for Rank Push (Diamond+)",
      "Ascendant 5-stack, Comms Required",
      "Immortal Lobby — Controller Main Wanted",
    ],
    roleLabels: ["Duelist", "Controller", "Initiator", "Sentinel"],
  },
  BGMI: {
    key: "BGMI",
    badgeColor: "#84CC16",
    accentColor: "#84CC16",
    tint: "rgba(132,204,22,0.12)",
    border: "rgba(132,204,22,0.45)",
    defaultOpenSlots: 3,
    rankTiers: ["Diamond / Crown", "Ace / Ace Master", "Ace Dominator", "Conqueror Lobby"],
    quickTitles: [
      "Ace Lobby, 4-Man Squad Push",
      "Conqueror Scrims — Serious Players",
      "Erangel Hot Drop, Ranked Only",
    ],
    roleLabels: ["Rusher", "Sniper", "IGL / Strategist", "Support"],
  },
  "APEX LEGENDS": {
    key: "APEX LEGENDS",
    badgeColor: "#94A3B8",
    accentColor: "#94A3B8",
    tint: "rgba(148,163,184,0.12)",
    border: "rgba(148,163,184,0.45)",
    defaultOpenSlots: 2,
    rankTiers: ["Platinum / Diamond", "Master", "Apex Predator", "Pubs / All Ranks"],
    quickTitles: [
      "Ranked Grind to Master — Need 1",
      "Apex Predator Lobby, Comms First",
      "Pubs Warmup Squad, Chill Vibes",
    ],
    roleLabels: ["Entry Fragger", "Support / Anchor", "IGL / Recon", "Flex"],
  },
  HACKATHON: {
    key: "HACKATHON",
    badgeColor: "#38BDF8",
    accentColor: "#38BDF8",
    tint: "rgba(56,189,248,0.12)",
    border: "rgba(56,189,248,0.45)",
    defaultOpenSlots: 3,
    rankTiers: [
      "Beginner / First-Timer",
      "Full-Stack + AI Builder",
      "Web3 / Smart Contracts",
      "UI/UX + Pitch Specialist",
    ],
    quickTitles: [
      "Web3 Dev + UI Designer for 36h Sprint",
      "AI Hackathon — Need Frontend Builder",
      "48h Sprint Team, Pitch Specialist Wanted",
    ],
    roleLabels: ["Frontend", "Backend", "Designer", "AI / ML"],
  },
};

export const REALM_LIST: RealmKey[] = ["FREE FIRE", "VALORANT", "BGMI", "APEX LEGENDS", "HACKATHON"];

export function resolveRealmKey(candidate?: string | null): RealmKey | null {
  if (!candidate) {
    return null;
  }
  const normalized = candidate.trim().toUpperCase();
  return REALM_LIST.includes(normalized as RealmKey) ? (normalized as RealmKey) : null;
}

export function getRealmConfig(candidate?: string | null): RealmConfig {
  const key = resolveRealmKey(candidate) ?? "VALORANT";
  return REALM_CONFIGS[key];
}
