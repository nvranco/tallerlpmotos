import "server-only";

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
  get adminToken() {
    return required("ADMIN_TOKEN", "dev-admin-token-solo-para-local");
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
