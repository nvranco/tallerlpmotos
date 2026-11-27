/**
 * Abre el panel del taller en tu navegador, en LOCAL. Usa ADMIN_TOKEN si está definido (en
 * el entorno o en los .env) y, si no, el de desarrollo de src/lib/env.ts. En producción:
 * railway-secrets.mjs.
 */
import { spawn } from "node:child_process";
import { existsSync, readFileSync } from "node:fs";

// Mismos archivos y prioridad que Next en desarrollo: lo ya definido no se pisa.
for (const file of [".env.development.local", ".env.local", ".env.development", ".env"]) {
  if (existsSync(file)) process.loadEnvFile(file);
}

const fallback = readFileSync("src/lib/env.ts", "utf8").match(/"ADMIN_TOKEN", "([^"]+)"/)?.[1];
const token = process.env.ADMIN_TOKEN || fallback;
if (!token) throw new Error("No encontré el token de desarrollo");
const link = `http://localhost:3000/admin/acceso/${encodeURIComponent(token)}`;

console.log(`\nLink del equipo (local):\n${link}\n`);
const opener = { win32: ["explorer.exe"], darwin: ["open"] }[process.platform] ?? ["xdg-open"];
if (!process.argv.includes("--solo-mostrar")) {
  spawn(opener[0], [link], { stdio: "ignore", detached: true }).unref();
}
