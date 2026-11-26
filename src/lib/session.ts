/** Firma y verificación de cookies. Sin dependencias de Next para poder usarse en proxy.ts. */
import { createHash, timingSafeEqual } from "node:crypto";
import { jwtVerify, SignJWT } from "jose";

export const ADMIN_COOKIE = "lp_admin";
export const OWNER_COOKIE = "lp_owner";
export const ADMIN_MAX_AGE = 60 * 60 * 24 * 90;
export const OWNER_MAX_AGE = 60 * 60 * 24 * 30;

const key = (secret: string) => new TextEncoder().encode(secret);

export const sha256 = (value: string) => createHash("sha256").update(value).digest("hex");

/** Comparación en tiempo constante (compara hashes para no filtrar el largo). */
export function safeEqual(a: string, b: string): boolean {
  return timingSafeEqual(Buffer.from(sha256(a)), Buffer.from(sha256(b)));
}

async function sign(payload: Record<string, unknown>, secret: string, maxAge: number) {
  return new SignJWT(payload)
    .setProtectedHeader({ alg: "HS256" })
    .setIssuedAt()
    .setExpirationTime(Math.floor(Date.now() / 1000) + maxAge)
    .sign(key(secret));
}

async function verify(token: string, secret: string) {
  try {
    const { payload } = await jwtVerify(token, key(secret), { algorithms: ["HS256"] });
    return payload;
  } catch {
    return null;
  }
}

/** La sesión queda atada al token vigente: si se rota ADMIN_TOKEN, se cierran todas. */
const adminFingerprint = (adminToken: string) => sha256(`admin:${adminToken}`).slice(0, 32);

export function signAdminSession(adminToken: string, secret: string) {
  return sign({ role: "admin", fp: adminFingerprint(adminToken) }, secret, ADMIN_MAX_AGE);
}

export async function isValidAdminSession(
  cookie: string | undefined,
  adminToken: string,
  secret: string,
): Promise<boolean> {
  if (!cookie) return false;
  const payload = await verify(cookie, secret);
  return payload?.role === "admin" && payload.fp === adminFingerprint(adminToken);
}

/** motoId → huella del mail con el que se verificó. Si el taller cambia el mail, caduca. */
export type OwnerGrants = Record<string, string>;

export const emailFingerprint = (email: string) =>
  sha256(`owner:${email.trim().toLowerCase()}`).slice(0, 32);

export function signOwnerSession(grants: OwnerGrants, secret: string) {
  return sign({ role: "owner", grants }, secret, OWNER_MAX_AGE);
}

export async function readOwnerSession(
  cookie: string | undefined,
  secret: string,
): Promise<OwnerGrants> {
  if (!cookie) return {};
  const payload = await verify(cookie, secret);
  if (payload?.role !== "owner" || typeof payload.grants !== "object" || !payload.grants) return {};
  return payload.grants as OwnerGrants;
}
