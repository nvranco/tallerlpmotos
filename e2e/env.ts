/** Valores de prueba: solo existen en el servidor local que levantan los tests. */
export const E2E_PORT = Number(process.env.E2E_PORT) || 3100;
export const E2E_ENV = {
  ADMIN_PASSWORD: "e2e-clave-solo-local",
  SESSION_SECRET: "e2e-session-secret-solo-local-0123456789",
  DEMO_ACCESS: "1",
  PUBLIC_URL: `http://localhost:${E2E_PORT}`,
  ALLOW_LOCAL_STORAGE: "1",
  DATABASE_POOL_MAX: "1",
};
