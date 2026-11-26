/**
 * Genera los secretos del servicio web y los carga en Railway. Los valores viajan por
 * stdin: no quedan en el historial de la terminal ni en archivos.
 *
 *   node scripts/railway-secrets.mjs          crea los que falten y muestra el link del equipo
 *   node scripts/railway-secrets.mjs --rotar  genera un link nuevo (cierra todas las sesiones)
 */
import { execFileSync } from "node:child_process";
import { randomBytes } from "node:crypto";

const PROJECT = "8c5739b4-849d-46c6-b7d3-f82f884adfa3";
const TARGET = ["--project", PROJECT, "--environment", "production", "--service", "web"];
const rotate = process.argv.includes("--rotar");

const railway = (args, input) =>
  execFileSync("railway", args, {
    input,
    encoding: "utf8",
    // En Windows la CLI es un .cmd. Los argumentos son constantes de este archivo.
    shell: process.platform === "win32",
    stdio: ["pipe", "pipe", "inherit"],
  });

const read = () => JSON.parse(railway(["variable", "list", ...TARGET, "--json"]));

const current = read();
const missing = ["ADMIN_TOKEN", "SESSION_SECRET"].filter(
  (name) => !current[name] || (rotate && name === "ADMIN_TOKEN"),
);

for (const [i, name] of missing.entries()) {
  // Solo la última carga dispara el redeploy.
  const skip = i < missing.length - 1 ? ["--skip-deploys"] : [];
  railway(
    ["variable", "set", name, "--stdin", ...TARGET, ...skip],
    randomBytes(32).toString("base64url"),
  );
  console.log(`${name}: cargado.`);
}
if (missing.length === 0) console.log("Los secretos ya estaban cargados.");

const { PUBLIC_URL, ADMIN_TOKEN } = read();
console.log("\nLink del equipo (compartilo solo con tu equipo):");
console.log(`${PUBLIC_URL}/admin/acceso/${ADMIN_TOKEN}\n`);
