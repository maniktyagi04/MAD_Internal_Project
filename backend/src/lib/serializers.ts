import type { InferSelectModel } from "drizzle-orm";
import type { users } from "../db/schema";

export type UserRecord = InferSelectModel<typeof users>;
export type PublicUser = Omit<UserRecord, "passwordHash">;

export function toPublicUser(user: UserRecord): PublicUser {
  const { passwordHash: _passwordHash, ...publicUser } = user;
  return publicUser;
}
