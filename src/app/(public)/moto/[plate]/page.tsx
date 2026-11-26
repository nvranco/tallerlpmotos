import { and, desc, eq, ne } from "drizzle-orm";
import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { Footer } from "@/components/public/footer";
import { PublicHeader } from "@/components/public/header";
import { MotoHeader, NextService, PlateNotFound } from "@/components/public/moto-parts";
import { SubscribeToggle } from "@/components/public/subscribe-toggle";
import { Timeline } from "@/components/public/timeline";
import { VerifyForm } from "@/components/public/verify-form";
import { db, schema } from "@/db";
import type { Client, Motorcycle } from "@/db/schema";
import { hasOwnerAccess, isAdmin } from "@/lib/auth";
import { formatPlate, isValidPlate, normalizePlate } from "@/lib/plate";

type Props = { params: Promise<{ plate: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const plate = formatPlate(decodeURIComponent((await params).plate));
  return { title: `Historial ${plate}`, robots: { index: false, follow: false } };
}

export default async function MotoPage({ params }: Props) {
  const raw = decodeURIComponent((await params).plate);
  const plate = normalizePlate(raw);
  if (raw !== plate) redirect(plate ? `/moto/${plate}` : "/historial");

  const moto = isValidPlate(plate)
    ? await db().query.motorcycles.findFirst({
        where: eq(schema.motorcycles.plate, plate),
        with: { client: true },
      })
    : undefined;

  return (
    <>
      <PublicHeader />
      <main className="mx-auto w-full max-w-2xl px-4 py-6">
        {moto ? <Content moto={moto} /> : <PlateNotFound plate={plate} />}
      </main>
      <Footer />
    </>
  );
}

async function Content({ moto }: { moto: Motorcycle & { client: Client } }) {
  const admin = await isAdmin();
  const owner = await hasOwnerAccess(moto.id, moto.client.email);

  if (!admin && !owner) {
    return (
      <section className="mx-auto max-w-md overflow-hidden rounded-md bg-surface">
        <p className="label-caps flex items-center justify-between bg-strip px-4 py-3 text-black">
          <span>Moto encontrada</span>
          <span>{formatPlate(moto.plate)}</span>
        </p>
        <VerifyForm plate={moto.plate} />
      </section>
    );
  }

  const jobs = await db().query.jobs.findMany({
    where: and(eq(schema.jobs.motorcycleId, moto.id), ne(schema.jobs.status, "en_taller")),
    orderBy: [desc(schema.jobs.finishedAt), desc(schema.jobs.id)],
    with: {
      notes: { orderBy: (n, { asc }) => asc(n.id) },
      photos: { orderBy: (p, { asc }) => asc(p.id) },
    },
  });

  return (
    <div className="flex flex-col gap-6">
      {admin && !owner && (
        <Link href={`/admin/motos/${moto.id}`} className="text-sm text-accent-text underline">
          Vista del taller: volver al panel
        </Link>
      )}
      <MotoHeader moto={moto} />
      <NextService moto={moto} />
      {owner && moto.client.email && (
        <SubscribeToggle
          plate={moto.plate}
          email={moto.client.email}
          enabled={!moto.client.emailOptOut}
        />
      )}
      <section aria-label="Historial de trabajos" className="pt-2">
        {jobs.length > 0 ? (
          <Timeline jobs={jobs} />
        ) : (
          <p className="rounded-md border border-line p-6 text-center text-muted">
            Todavía no hay trabajos finalizados. Cuando terminemos el primero lo vas a ver acá.
          </p>
        )}
      </section>
    </div>
  );
}
