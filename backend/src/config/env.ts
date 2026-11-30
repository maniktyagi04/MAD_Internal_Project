import "dotenv/config";

export const env = {
  port: Number(process.env.PORT ?? 5000),
  databaseUrl: process.env.DATABASE_URL ?? "",
  jwtSecret: process.env.JWT_SECRET ?? "squadup-development-secret",
  jwtExpiresIn: process.env.JWT_EXPIRES_IN ?? "30d",
  clientOrigin: process.env.CLIENT_ORIGIN ?? "*",
};

if (!env.databaseUrl) {
  throw new Error("DATABASE_URL is missing. Copy backend/.env.example to backend/.env.");
}
