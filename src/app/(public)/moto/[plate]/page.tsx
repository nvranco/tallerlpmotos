import { and, desc, eq, ne } from "drizzle-orm";
import { Download } from "lucide-react";
import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { BikePhoto } from "@/components/public/bike-photo";
import { Footer } from "@/components/public/footer";
import { PublicHeader } from "@/components/public/header";
import { MotoHeader, PlateInvalid, PlateNotFound } from "@/components/public/moto-parts";
import { StepScreen } from "@/components/public/step-screen";
import { Timeline } from "@/components/public/timeline";
import { VerifyForm } from "@/components/public/verify-form";
import { buttonClass } from "@/components/ui/button";
import { db, schema } from "@/db";
import type { Client, Motorcycle } from "@/db/schema";
import { hasOwnerAccess, isViewer } from "@/lib/auth";
import { brandName } from "@/lib/brands";
import { pickCover } from "@/lib/photos";
import { formatPlate, isValidPlate, normalizePlate } from "@/lib/plate";

type Props = { params: Promise<{ plate: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const raw = safeDecode((await params).plate);
  const title = isValidPlate(raw) ? `Historial ${formatPlate(raw)}` : "Historial";
  return { title, robots: { index: false, follow: false } };
}

/** Un `%` suelto en la URL no tiene que romper la página. */
function safeDecode(value: string): string {
  try {
    return decodeURIComponent(value);
  } catch {
    return value;
  }
}

export default async function MotoPage({ params }: Props) {
  const raw = safeDecode((await params).plate);
  const plate = normalizePlate(raw);
  // Solo se limpia lo que una patente puede traer (espacios, guiones, minúsculas). Si hay otra
  // cosa, o no tiene forma de patente, se avisa en vez de buscar algo que el usuario no escribió.
  const looksLikePlate =
    /^[A-Za-z0-9 .-]+$/.test(raw) &&
    raw.replace(/[ .-]/g, "").length === plate.length &&
    isValidPlate(plate);
  if (!looksLikePlate) {
    return (
      <>
        <PublicHeader />
        <main className="mx-auto flex w-full max-w-2xl flex-1 flex-col px-4 py-6">
          <PlateInvalid />
        </main>
        <Footer />
      </>
    );
  }
  if (raw !== plate) redirect(`/moto/${plate}`);

  const moto = await db().query.motorcycles.findFirst({
    where: eq(schema.motorcycles.plate, plate),
    with: { client: true },
  });

  const admin = moto ? await isViewer() : false;
  const owner = moto ? await hasOwnerAccess(moto.id, moto.client.email) : false;

  return (
    <>
      {/* Con sesión del taller, "volver" lleva a la ficha en el panel. */}
      <PublicHeader
        back={moto && admin ? { href: `/admin/motos/${moto.id}`, label: "Volver" } : undefined}
      />
      {moto && !admin && !owner ? (
        <StepScreen
          current={2}
          title="¿Cuál es tu mail?"
          subtitle="Indicá el mail que dejaste para proteger los datos de tu moto."
        >
          <VerifyForm plate={moto.plate} />
        </StepScreen>
      ) : (
        <main className="mx-auto flex w-full max-w-2xl flex-1 flex-col px-4 py-6">
          {moto ? <History moto={moto} /> : <PlateNotFound plate={plate} />}
        </main>
      )}
      <Footer />
    </>
  );
}

async function History({ moto }: { moto: Motorcycle }) {
  const jobs = await db().query.jobs.findMany({
    where: and(eq(schema.jobs.motorcycleId, moto.id), ne(schema.jobs.status, "en_taller")),
    orderBy: [desc(schema.jobs.finishedAt), desc(schema.jobs.id)],
    with: {
      notes: { orderBy: (n, { asc }) => asc(n.id) },
      photos: { orderBy: (p, { asc }) => asc(p.id) },
    },
  });

  const intake = await db()
    .select()
    .from(schema.jobPhotos)
    .where(eq(schema.jobPhotos.motorcycleId, moto.id));
  // Fotos de trabajos finalizados y la de ingreso: son las que el dueño puede ver.
  const cover = pickCover([...jobs.flatMap((job) => job.photos), ...intake]);

  return (
    <div className="flex flex-1 flex-col gap-6">
      <MotoHeader moto={moto} />
      {cover && <BikePhoto photo={cover} name={`${brandName(moto.brand)} ${moto.model}`} />}
      {(jobs.length > 0 || intake.length > 0) && (
        // Enlace común: la respuesta es un archivo, no una pantalla.
        <a href={`/api/historial/${moto.plate}`} download className={buttonClass({ size: "lg" })}>
          <Download aria-hidden />
          <span className="cap-center">Descargar PDF</span>
        </a>
      )}
      <section aria-label="Historial de trabajos" className="pt-2">
        {jobs.length > 0 || intake.length > 0 ? (
          <Timeline jobs={jobs} intake={intake} />
        ) : (
          <p className="rounded-md border border-line p-6 text-center text-muted">
            Todavía no hay trabajos finalizados. Cuando terminemos el primero lo vas a ver acá.
          </p>
        )}
      </section>
    </div>
  );
}
