/** Base vacía + datos de demo + build de producción servido en el puerto de pruebas. */
import { spawn } from "node:child_process";
import { rm } from "node:fs/promises";
import { E2E_ENV, E2E_PORT } from "../e2e/env";
import { startLocalDb } from "./local-db";

await rm(".pglite-e2e", { recursive: true, force: true });
const db = await startLocalDb(".pglite-e2e", 54330);
const env = { ...process.env, ...E2E_ENV, DATABASE_URL: db.url };

const run = (command: string) =>
  new Promise<void>((resolve, reject) => {
    spawn(command, { env, shell: true, stdio: "inherit" }).on("exit", (code) =>
      code === 0 ? resolve() : reject(new Error(`Falló: ${command}`)),
    );
  });

await run("pnpm db:migrate");
await run("pnpm db:seed");
await run(`pnpm exec next start -p ${E2E_PORT}`);
await db.stop();
