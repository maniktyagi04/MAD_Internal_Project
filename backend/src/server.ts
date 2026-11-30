import cors from "cors";
import express, { type NextFunction, type Request, type Response } from "express";
import { createServer } from "node:http";
import { env } from "./config/env";
import { startAutoDissolve } from "./jobs/autoDissolve";
import { authRouter } from "./routes/auth";
import { lobbiesRouter } from "./routes/lobbies";
import { usersRouter } from "./routes/users";
import { initializeSocketServer } from "./sockets/lobbySocket";

const app = express();

app.use(cors({ origin: env.clientOrigin === "*" ? true : env.clientOrigin, credentials: true }));
app.use(express.json({ limit: "1mb" }));

app.get("/health", (_req, res) => {
  res.json({ status: "ok", service: "squadup-api" });
});

app.use("/api/auth", authRouter);
app.use("/api/users", usersRouter);
app.use("/api/lobbies", lobbiesRouter);

app.use((_req, res) => {
  res.status(404).json({ error: "NOT_FOUND" });
});

app.use((error: unknown, _req: Request, res: Response, _next: NextFunction) => {
  console.error("[api] unhandled error", error);
  res.status(500).json({ error: "INTERNAL_ERROR" });
});

const httpServer = createServer(app);
const io = initializeSocketServer(httpServer);

startAutoDissolve((lobbyIds) => {
  for (const lobbyId of lobbyIds) {
    io.to(`lobby:${lobbyId}`).emit("lobby:dissolved", { lobbyId });
  }
  io.emit("lobbies:changed", { dissolvedLobbyIds: lobbyIds });
});

httpServer.listen(env.port, () => {
  console.log(`SquadUp API listening on http://127.0.0.1:${env.port}`);
});
