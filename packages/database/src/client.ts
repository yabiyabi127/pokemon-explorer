import "server-only";
import postgres from "postgres";

let databaseClient: ReturnType<typeof postgres> | undefined;

export function getDatabase() {
  const connectionString = process.env.DATABASE_URL;
  if (!connectionString) {
    throw new Error("DATABASE_URL is not configured. Start PostgreSQL and configure the environment.");
  }

  if (!databaseClient) {
    const maxConnections = Number(process.env.DB_POOL_MAX ?? 10);
    databaseClient = postgres(connectionString, {
      max: Number.isFinite(maxConnections) && maxConnections > 0 ? maxConnections : 10,
      idle_timeout: 20,
      connect_timeout: 10,
      prepare: false,
    });
  }

  return databaseClient;
}
