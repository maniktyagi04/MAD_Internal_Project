export const colors = {
  canvas: "#0D1110",
  surface: "#181F1C",
  raised: "#1F2723",
  hairline: "#28332E",
  lime: "#B8F838",
  emerald: "#22C55E",
  ink: "#F8FAFC",
  muted: "#94A3B8",
  faint: "#64748B",
  valorant: "#EF4444",
  hackathon: "#38BDF8",
  freefire: "#22C55E",
  bgmi: "#84CC16",
  prize: "#A855F7",
} as const;

export const gradients = {
  limeGlow: ["rgba(184,248,56,0.28)", "rgba(184,248,56,0)"],
  heroFade: ["rgba(13,17,16,0)", "rgba(13,17,16,0.92)"],
} as const;

export type RealmKey = "VALORANT" | "HACKATHON" | "FREE FIRE" | "BGMI" | "APEX LEGENDS";

export const realmStyles: Record<string, { badgeClass: string; textClass: string; dotClass: string }> = {
  VALORANT: { badgeClass: "bg-valorant", textClass: "text-ink", dotClass: "bg-valorant" },
  HACKATHON: { badgeClass: "bg-hackathon", textClass: "text-canvas", dotClass: "bg-hackathon" },
  "FREE FIRE": { badgeClass: "bg-freefire", textClass: "text-canvas", dotClass: "bg-freefire" },
  BGMI: { badgeClass: "bg-bgmi", textClass: "text-canvas", dotClass: "bg-bgmi" },
  "APEX LEGENDS": { badgeClass: "bg-raised", textClass: "text-ink", dotClass: "bg-muted" },
};

export const realmOptions: RealmKey[] = ["VALORANT", "FREE FIRE", "BGMI", "HACKATHON", "APEX LEGENDS"];

export const rankTierOptions = [
  "Diamond / Ascendant",
  "Immortal / Radiant",
  "Grandmaster / Conqueror",
  "Platinum / Emerald",
  "Open / Unranked",
];

export const roleOptions = ["Duelist", "Controller", "Initiator", "IGL / Rusher", "Full-Stack Builder"];

export const autoDissolveOptions = [15, 30, 60, 120];

export const categoryFilters = ["ALL", "FREE FIRE", "VALORANT", "HACKATHON", "BGMI"];

export const endorsementIcons: Record<string, string> = {
  "Great Comms": "💎",
  "Non-Toxic": "🛡️",
  "Clutch Player": "🔥",
  "Never AFK": "⚡",
  "Always On Time": "⏱️",
  "Ships Fast": "🚀",
};
