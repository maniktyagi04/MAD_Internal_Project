import { and, lte, ne } from "drizzle-orm";
import { db } from "../db";
import { lobbies } from "../db/schema";

const SWEEP_INTERVAL_MS = 15_000;

export function startAutoDissolve(onDissolved: (lobbyIds: string[]) => void): () => void {
  const runSweep = async () => {
    try {
      const dissolved = await db
        .update(lobbies)
        .set({ status: "DISSOLVED" })
        .where(and(lte(lobbies.expiresAt, new Date()), ne(lobbies.status, "DISSOLVED")))
        .returning({ id: lobbies.id });

      if (dissolved.length > 0) {
        onDissolved(dissolved.map((row) => row.id));
      }
    } catch (error) {
      console.error("[auto-dissolve] sweep failed", error);
    }
  };

  void runSweep();
  const timer = setInterval(() => {
    void runSweep();
  }, SWEEP_INTERVAL_MS);

  return () => clearInterval(timer);
}
