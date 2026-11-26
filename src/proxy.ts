import { type NextRequest, NextResponse } from "next/server";
import { ADMIN_COOKIE, isValidAdminSession } from "@/lib/session";

/** Chequeo temprano del panel. Cada página y acción vuelve a validar con requireAdmin(). */
export async function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;
  if (pathname === "/admin/ingresar" || pathname.startsWith("/admin/acceso/")) {
    return NextResponse.next();
  }

  const dev = process.env.NODE_ENV !== "production";
  const adminToken = process.env.ADMIN_TOKEN || (dev ? "dev-admin-token-solo-para-local" : "");
  const secret =
    process.env.SESSION_SECRET || (dev ? "dev-session-secret-solo-para-local-0123456789" : "");

  const valid =
    Boolean(adminToken && secret) &&
    (await isValidAdminSession(request.cookies.get(ADMIN_COOKIE)?.value, adminToken, secret));

  if (valid) return NextResponse.next();
  return NextResponse.redirect(new URL("/admin/ingresar", request.url));
}

export const config = { matcher: ["/admin", "/admin/:path*"] };
