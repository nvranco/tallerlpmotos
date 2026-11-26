import { cookies } from "next/headers";
import { NextResponse } from "next/server";
import { cookieOptions } from "@/lib/auth";
import { env } from "@/lib/env";
import { clientIp, consumeAttempt } from "@/lib/rate-limit";
import { ADMIN_COOKIE, ADMIN_MAX_AGE, safeEqual, signAdminSession } from "@/lib/session";

/** Link especial del equipo: /admin/acceso/<ADMIN_TOKEN> */
export async function GET(request: Request, ctx: { params: Promise<{ token: string }> }) {
  const { token } = await ctx.params;
  const allowed = await consumeAttempt(`admin:${clientIp(request.headers)}`, 20);
  const valid = allowed && safeEqual(token, env.adminToken);

  if (valid) {
    const session = await signAdminSession(env.adminToken, env.sessionSecret);
    (await cookies()).set(ADMIN_COOKIE, session, cookieOptions(ADMIN_MAX_AGE));
  }

  // Location relativa: detrás del proxy de Railway, request.url no trae el dominio público.
  return new NextResponse(null, {
    status: 303,
    headers: {
      Location: valid ? "/admin" : "/admin/ingresar?error=1",
      "Cache-Control": "no-store",
      "Referrer-Policy": "no-referrer",
    },
  });
}
