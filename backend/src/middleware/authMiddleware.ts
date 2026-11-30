import type { NextFunction, Request, Response } from "express";
import jwt from "jsonwebtoken";
import { env } from "../config/env";

export type SessionPayload = {
  userId: string;
  username: string;
};

declare global {
  namespace Express {
    interface Request {
      session?: SessionPayload;
    }
  }
}

export function signSessionToken(payload: SessionPayload): string {
  return jwt.sign(payload, env.jwtSecret, { expiresIn: env.jwtExpiresIn } as jwt.SignOptions);
}

export function verifySessionToken(token: string): SessionPayload | null {
  try {
    const decoded = jwt.verify(token, env.jwtSecret) as SessionPayload;
    return decoded?.userId ? decoded : null;
  } catch {
    return null;
  }
}

export function authMiddleware(req: Request, res: Response, next: NextFunction) {
  const header = req.headers.authorization;
  if (!header?.startsWith("Bearer ")) {
    return res.status(401).json({ error: "UNAUTHORIZED", message: "A valid session token is required." });
  }

  const session = verifySessionToken(header.slice(7));
  if (!session) {
    return res.status(401).json({ error: "UNAUTHORIZED", message: "Your session has expired. Sign in again." });
  }

  req.session = session;
  return next();
}
