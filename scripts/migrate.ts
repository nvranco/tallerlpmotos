/** Aplica las migraciones pendientes. Corre antes de cada deploy en Railway. */
import { drizzle } from "drizzle-orm/node-postgres";
import { migrate } from "drizzle-orm/node-postgres/migrator";
import pg from "pg";

const url = process.env.DATABASE_URL || "postgres://postgres:postgres@127.0.0.1:54329/postgres";
const pool = new pg.Pool({ connectionString: url, max: 1 });
try {
  await migrate(drizzle(pool), { migrationsFolder: "drizzle" });
  console.log("Migraciones aplicadas.");
} finally {
  await pool.end();
}
