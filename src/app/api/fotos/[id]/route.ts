import { eq } from "drizzle-orm";
import { NextResponse } from "next/server";
import { db, schema } from "@/db";
import { hasOwnerAccess, isViewer } from "@/lib/auth";
import { readPhoto } from "@/lib/storage";

const notFound = () => new NextResponse("No encontrado", { status: 404 });

/** Las fotos solo salen para el equipo o para el dueño verificado de esa moto. */
export async function GET(request: Request, ctx: { params: Promise<{ id: string }> }) {
  const id = Number((await ctx.params).id);
  if (!Number.isInteger(id) || id <= 0) return notFound();

  const photo = await db().query.jobPhotos.findFirst({
    where: eq(schema.jobPhotos.id, id),
    with: {
      job: { with: { motorcycle: { with: { client: true } } } },
      motorcycle: { with: { client: true } },
    },
  });
  if (!photo) return notFound();

  if (!(await isViewer())) {
    // De un trabajo o de ingreso: en los dos casos manda el dueño de la moto.
    const moto = photo.job?.motorcycle ?? photo.motorcycle;
    if (!moto || photo.job?.status === "en_taller") return notFound();
    if (!(await hasOwnerAccess(moto.id, moto.client.email))) return notFound();
  }

  const thumb = new URL(request.url).searchParams.get("size") === "thumb";
  const result = await readPhoto(thumb ? photo.thumbKey : photo.storageKey);
  if ("url" in result) {
    return NextResponse.redirect(result.url, {
      status: 302,
      headers: { "Cache-Control": "private, max-age=3000" },
    });
  }
  return new NextResponse(new Uint8Array(result.body), {
    headers: { "Content-Type": "image/webp", "Cache-Control": "private, max-age=86400" },
  });
}
