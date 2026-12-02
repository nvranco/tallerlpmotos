import "server-only";

/** Solo para desarrollo en tu compu (está anotada en .env.example). */
const DEV_ADMIN_PASSWORD = "taller-local";

function required(name: string, devFallback: string): string {
  const value = process.env[name];
  if (value) return value;
  if (process.env.NODE_ENV === "production") {
    throw new Error(`Falta la variable de entorno ${name}`);
  }
  return devFallback;
}

/** Lectura perezosa: el build no necesita secretos. */
export const env = {
  get databaseUrl() {
    return required("DATABASE_URL", "postgres://postgres:postgres@127.0.0.1:54329/postgres");
  },
  /**
   * Contraseña del taller. Sin ella en producción nadie puede entrar al panel, pero la web
   * pública sigue andando: por eso no corta con un error.
   */
  get adminPassword() {
    const fallback = process.env.NODE_ENV === "production" ? "" : DEV_ADMIN_PASSWORD;
    return process.env.ADMIN_PASSWORD?.trim() || fallback || null;
  },
  /** Con DEMO_ACCESS=1, /demo abre el panel en solo lectura. Sin la variable, ese link no existe. */
  get demoAccess() {
    return process.env.DEMO_ACCESS === "1";
  },
  get sessionSecret() {
    return required("SESSION_SECRET", "dev-session-secret-solo-para-local-0123456789");
  },
  get publicUrl() {
    return (process.env.PUBLIC_URL || "http://localhost:3000").replace(/\/$/, "");
  },
  get resendApiKey() {
    return process.env.RESEND_API_KEY || null;
  },
  get emailFrom() {
    return process.env.EMAIL_FROM || "LP Motos <onboarding@resend.dev>";
  },
  get bucket() {
    const endpoint = process.env.BUCKET_ENDPOINT;
    const name = process.env.BUCKET_NAME;
    const accessKeyId = process.env.BUCKET_ACCESS_KEY_ID;
    const secretAccessKey = process.env.BUCKET_SECRET_ACCESS_KEY;
    if (!endpoint || !name || !accessKeyId || !secretAccessKey) return null;
    return {
      endpoint,
      name,
      accessKeyId,
      secretAccessKey,
      region: process.env.BUCKET_REGION || "auto",
      pathStyle: process.env.BUCKET_PATH_STYLE === "true",
    };
  },
};
