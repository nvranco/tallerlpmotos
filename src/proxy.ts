import { type NextRequest, NextResponse } from "next/server";
import { ADMIN_COOKIE, DEMO_COOKIE, isValidAdminSession, isValidDemoSession } from "@/lib/session";

/** Chequeo temprano del panel. Cada página y acción vuelve a validar con requireViewer() o requireAdmin(). */
export async function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;
  if (pathname === "/admin/ingresar") {
    return NextResponse.next();
  }

  const dev = process.env.NODE_ENV !== "production";
  const password = process.env.ADMIN_PASSWORD?.trim() || (dev ? "taller-local" : "");
  const secret =
    process.env.SESSION_SECRET || (dev ? "dev-session-secret-solo-para-local-0123456789" : "");

  const admin =
    Boolean(password && secret) &&
    (await isValidAdminSession(request.cookies.get(ADMIN_COOKIE)?.value, password, secret));
  // La demo solo mira: las acciones que cambian datos la frenan con requireAdmin().
  const demo =
    !admin &&
    process.env.DEMO_ACCESS === "1" &&
    Boolean(secret) &&
    (await isValidDemoSession(request.cookies.get(DEMO_COOKIE)?.value, secret));

  if (admin || demo) return NextResponse.next();
  return NextResponse.redirect(new URL("/admin/ingresar", request.url));
}

export const config = { matcher: ["/admin", "/admin/:path*"] };
