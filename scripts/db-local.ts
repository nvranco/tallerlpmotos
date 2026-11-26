/** Postgres embebido (PGlite) para desarrollar sin Docker. Datos en .pglite/ */
import { startLocalDb } from "./local-db";

const db = await startLocalDb(".pglite", 54329);
console.log(`Base local lista en ${db.url}`);

for (const signal of ["SIGINT", "SIGTERM"] as const) {
  process.on(signal, async () => {
    await db.stop();
    process.exit(0);
  });
}
