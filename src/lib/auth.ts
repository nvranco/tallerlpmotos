import "server-only";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { env } from "./env";
import {
  ADMIN_COOKIE,
  ADMIN_MAX_AGE,
  DEMO_COOKIE,
  DEMO_MAX_AGE,
  emailFingerprint,
  isValidAdminSession,
  isValidDemoSession,
  OWNER_COOKIE,
  OWNER_MAX_AGE,
  readOwnerSession,
  signAdminSession,
  signDemoSession,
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

/** Sesión de demo: solo mira. Si se quita DEMO_ACCESS, todas las sesiones de demo caducan. */
export async function isDemo(): Promise<boolean> {
  if (!env.demoAccess) return false;
  const store = await cookies();
  return isValidDemoSession(store.get(DEMO_COOKIE)?.value, env.sessionSecret);
}

/** Quien puede mirar el panel y sus fotos: el equipo, o la demo de solo lectura. */
export async function isViewer(): Promise<boolean> {
  return (await isAdmin()) || (await isDemo());
}

/** Para las páginas del panel: mirar alcanza. */
export async function requireViewer(): Promise<void> {
  if (!(await isViewer())) redirect("/admin/ingresar");
}

/**
 * Para toda Server Action que cambia algo: solo el equipo. La demo cae en una pantalla que
 * avisa que es de solo lectura, así que una acción nueva que olvide esta línea falla cerrada.
 */
export async function requireAdmin(): Promise<void> {
  if (await isAdmin()) return;
  redirect((await isDemo()) ? "/admin/solo-lectura" : "/admin/ingresar");
}

export async function startAdminSession(password: string) {
  const token = await signAdminSession(password, env.sessionSecret);
  (await cookies()).set(ADMIN_COOKIE, token, cookieOptions(ADMIN_MAX_AGE));
}

export async function startDemoSession() {
  const token = await signDemoSession(env.sessionSecret);
  (await cookies()).set(DEMO_COOKIE, token, cookieOptions(DEMO_MAX_AGE));
}

export async function endAdminSession() {
  const store = await cookies();
  store.delete(ADMIN_COOKIE);
  store.delete(DEMO_COOKIE);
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
