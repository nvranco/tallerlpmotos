/**
 * Genera el secreto de las sesiones y lo carga en Railway. Viaja por stdin: no queda en
 * el historial de la terminal ni en archivos. La contraseña del panel (ADMIN_PASSWORD) la
 * cargás vos en las variables del servicio web.
 *
 *   node scripts/railway-secrets.mjs
 */
import { execSync } from "node:child_process";
import { randomBytes } from "node:crypto";

const PROJECT = "8c5739b4-849d-46c6-b7d3-f82f884adfa3";
const TARGET = ["--project", PROJECT, "--environment", "production", "--service", "web"];

// Un solo string de comando: en Windows la CLI es un .cmd y todos los argumentos son fijos.
const railway = (args, input) =>
  execSync(["railway", ...args].join(" "), {
    input,
    encoding: "utf8",
    stdio: ["pipe", "pipe", "inherit"],
  });

const current = JSON.parse(railway(["variable", "list", ...TARGET, "--json"]));

if (current.SESSION_SECRET) console.log("SESSION_SECRET ya estaba cargado.");
else {
  railway(
    ["variable", "set", "SESSION_SECRET", "--stdin", ...TARGET],
    randomBytes(32).toString("base64url"),
  );
  console.log("SESSION_SECRET: cargado.");
}

console.log(
  current.ADMIN_PASSWORD
    ? `\nADMIN_PASSWORD está cargada. El panel está en ${current.PUBLIC_URL}/admin`
    : "\nFalta ADMIN_PASSWORD: cargala en Railway, en las variables del servicio web.",
);
