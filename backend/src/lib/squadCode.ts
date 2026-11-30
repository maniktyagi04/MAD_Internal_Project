import { eq } from "drizzle-orm";
import { db } from "../db";
import { lobbies } from "../db/schema";

export async function generateSquadCode(): Promise<string> {
  for (let attempt = 0; attempt < 15; attempt += 1) {
    const candidate = `#SQ-${Math.floor(1000 + Math.random() * 9000)}`;
    const [existing] = await db.select({ id: lobbies.id }).from(lobbies).where(eq(lobbies.squadCode, candidate)).limit(1);
    if (!existing) {
      return candidate;
    }
  }
  throw new Error("Unable to allocate a unique squad code");
}
