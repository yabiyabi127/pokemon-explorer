import "dotenv/config";
import postgres from "postgres";
import { readdir, readFile } from "node:fs/promises";
import { fileURLToPath } from "node:url";
import path from "node:path";

const databaseUrl = process.env.DATABASE_URL;

if (!databaseUrl) {
  throw new Error("DATABASE_URL is required. Copy .env.example to .env and configure it first.");
}

const migrationsDirectory = fileURLToPath(
  new URL("../packages/database/migrations/", import.meta.url),
);
const client = postgres(databaseUrl, { max: 1, connect_timeout: 10 });

try {
  await client`
    CREATE TABLE IF NOT EXISTS _schema_migrations (
      filename TEXT PRIMARY KEY,
      applied_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    )
  `;

  const migrationFiles = (await readdir(migrationsDirectory))
    .filter((file) => file.endsWith(".sql"))
    .sort((left, right) => left.localeCompare(right));

  for (const filename of migrationFiles) {
    const [existing] = await client`
      SELECT filename FROM _schema_migrations WHERE filename = ${filename}
    `;

    if (existing) {
      console.info(`↷ Already applied: ${filename}`);
      continue;
    }

    const migrationPath = path.join(migrationsDirectory, filename);
    const migrationSql = await readFile(migrationPath, "utf8");

    await client.begin(async (transaction) => {
      await transaction.unsafe(migrationSql);
      await transaction`
        INSERT INTO _schema_migrations (filename) VALUES (${filename})
      `;
    });

    console.info(`✓ Applied: ${filename}`);
  }

  console.info("Database migrations are up to date.");
} finally {
  await client.end();
}
