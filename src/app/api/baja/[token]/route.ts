import { NextResponse } from "next/server";
import { setOptOut } from "@/lib/subscription";

type Context = { params: Promise<{ token: string }> };

/** Baja en un clic (RFC 8058): la dispara el cliente de correo con un POST. */
export async function POST(_request: Request, ctx: Context) {
  await setOptOut((await ctx.params).token, true);
  return new NextResponse(null, { status: 200 });
}

export async function GET(_request: Request, ctx: Context) {
  const { token } = await ctx.params;
  return new NextResponse(null, {
    status: 303,
    headers: { Location: `/baja/${encodeURIComponent(token)}` },
  });
}
