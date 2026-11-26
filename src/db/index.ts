import "server-only";
import { drizzle, type NodePgDatabase } from "drizzle-orm/node-postgres";
import pg from "pg";
import { env } from "@/lib/env";
import * as schema from "./schema";

type Database = NodePgDatabase<typeof schema>;
const globalForDb = globalThis as unknown as { lpDb?: Database; lpPool?: pg.Pool };

function create(): Database {
  const pool = new pg.Pool({
    connectionString: env.databaseUrl,
    // La base local (PGlite) rinde mejor con una sola conexión.
    max: Number(process.env.DATABASE_POOL_MAX || (process.env.DATABASE_URL ? 10 : 1)),
  });
  // Una conexión ociosa que se corta no debe tirar el proceso.
  pool.on("error", (error) => console.error("Conexión a la base:", error.message));
  globalForDb.lpPool = pool;
  return drizzle(pool, { schema });
}

export function db(): Database {
  globalForDb.lpDb ??= create();
  return globalForDb.lpDb;
}

export async function closeDb() {
  await globalForDb.lpPool?.end();
  globalForDb.lpDb = undefined;
  globalForDb.lpPool = undefined;
}

export { schema };
