import "server-only";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { env } from "./env";
import {
  ADMIN_COOKIE,
  ADMIN_MAX_AGE,
  emailFingerprint,
  isValidAdminSession,
  OWNER_COOKIE,
  OWNER_MAX_AGE,
  readOwnerSession,
  signAdminSession,
  signOwnerSession,
} from "./session";

const cookieOptions = (maxAge: number) => ({
  httpOnly: true,
  sameSite: "lax" as const,
  secure: process.env.NODE_ENV === "production",
  path: "/",
  maxAge,
});

export async function isAdmin(): Promise<boolean> {
  const store = await cookies();
  const password = env.adminPassword;
  if (!password) return false;
  return isValidAdminSession(store.get(ADMIN_COOKIE)?.value, password, env.sessionSecret);
}

/** Se llama en cada página y Server Action del panel: proxy.ts solo no alcanza. */
export async function requireAdmin(): Promise<void> {
  if (!(await isAdmin())) redirect("/admin/ingresar");
}

export async function startAdminSession(password: string) {
  const token = await signAdminSession(password, env.sessionSecret);
  (await cookies()).set(ADMIN_COOKIE, token, cookieOptions(ADMIN_MAX_AGE));
}

export async function endAdminSession() {
  (await cookies()).delete(ADMIN_COOKIE);
}

export async function hasOwnerAccess(motoId: number, email: string | null): Promise<boolean> {
  if (!email) return false;
  const store = await cookies();
  const grants = await readOwnerSession(store.get(OWNER_COOKIE)?.value, env.sessionSecret);
  return grants[String(motoId)] === emailFingerprint(email);
}

export async function grantOwnerAccess(motoId: number, email: string) {
  const store = await cookies();
  const grants = await readOwnerSession(store.get(OWNER_COOKIE)?.value, env.sessionSecret);
  grants[String(motoId)] = emailFingerprint(email);
  // Se limita la cantidad para que la cookie no crezca sin fin.
  const trimmed = Object.fromEntries(Object.entries(grants).slice(-20));
  const token = await signOwnerSession(trimmed, env.sessionSecret);
  store.set(OWNER_COOKIE, token, cookieOptions(OWNER_MAX_AGE));
}
