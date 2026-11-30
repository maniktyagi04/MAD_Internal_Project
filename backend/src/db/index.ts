import { drizzle } from "drizzle-orm/node-postgres";
import { Pool } from "pg";
import { env } from "../config/env";
import * as schema from "./schema";

const requiresTls = !env.databaseUrl.includes("localhost") && !env.databaseUrl.includes("127.0.0.1");

export const pool = new Pool({
  connectionString: env.databaseUrl,
  max: 10,
  ssl: requiresTls ? { rejectUnauthorized: false } : undefined,
});

export const db = drizzle(pool, { schema });
