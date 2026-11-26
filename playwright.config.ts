import { defineConfig } from "@playwright/test";
import { E2E_PORT } from "./e2e/env";

export default defineConfig({
  testDir: "e2e",
  // Comparten la base: en orden y de a uno.
  workers: 1,
  fullyParallel: false,
  reporter: "list",
  timeout: 60_000,
  use: {
    baseURL: `http://localhost:${E2E_PORT}`,
    // Usa el Edge instalado: no hace falta descargar navegadores.
    channel: process.env.E2E_CHANNEL || "msedge",
    viewport: { width: 375, height: 812 },
    screenshot: "only-on-failure",
  },
  webServer: {
    command: "pnpm exec tsx scripts/e2e-server.ts",
    url: `http://localhost:${E2E_PORT}`,
    timeout: 120_000,
    reuseExistingServer: false,
  },
});
