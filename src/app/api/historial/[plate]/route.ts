import { and, desc, eq, ne } from "drizzle-orm";
import { NextResponse } from "next/server";
import { db, schema } from "@/db";
import { hasOwnerAccess, isViewer } from "@/lib/auth";
import { normalizePlate } from "@/lib/plate";
import { renderHistory } from "@/pdf/render-history";

const notFound = () => new NextResponse("No encontrado", { status: 404 });

/** El historial en PDF: solo para el equipo o para el dueño verificado de esa moto. */
export async function GET(_request: Request, ctx: { params: Promise<{ plate: string }> }) {
  const plate = normalizePlate((await ctx.params).plate);
  const moto = await db().query.motorcycles.findFirst({
    where: eq(schema.motorcycles.plate, plate),
    with: { client: true, intakePhotos: true },
  });
  if (!moto) return notFound();
  if (!(await isViewer()) && !(await hasOwnerAccess(moto.id, moto.client.email))) return notFound();

  const jobs = await db().query.jobs.findMany({
    where: and(eq(schema.jobs.motorcycleId, moto.id), ne(schema.jobs.status, "en_taller")),
    orderBy: [desc(schema.jobs.finishedAt), desc(schema.jobs.id)],
    with: {
      notes: { orderBy: (n, { asc }) => asc(n.id) },
      photos: { orderBy: (p, { asc }) => asc(p.id) },
    },
  });
  const pdf = await renderHistory(moto, jobs, moto.intakePhotos);

  return new NextResponse(new Uint8Array(pdf), {
    headers: {
      "Content-Type": "application/pdf",
      "Content-Disposition": `attachment; filename="historial-${plate}.pdf"`,
      "Cache-Control": "private, no-store",
    },
  });
}
