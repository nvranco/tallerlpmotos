import { desc, eq } from "drizzle-orm";
import { Clock, Eye, Pencil, Plus, UserRound } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { setIntakeCover } from "@/app/admin/_actions/job-content";
import { CoverStar } from "@/components/admin/cover-star";
import { JobList } from "@/components/admin/job-list";
import { PageHeader, Section } from "@/components/admin/page-header";
import { Gallery } from "@/components/gallery";
import { buttonClass } from "@/components/ui/button";
import { WhatsAppButton } from "@/components/whatsapp-button";
import { db, schema } from "@/db";
import { requireViewer } from "@/lib/auth";
import { brandName } from "@/lib/brands";
import { formatDate } from "@/lib/dates";
import { toId } from "@/lib/params";
import { formatPlate } from "@/lib/plate";
import { whatsappUrl } from "@/lib/whatsapp";

export const metadata: Metadata = { title: "Moto" };

const link = `${buttonClass({ variant: "ghost" })} px-3`;

export default async function MotoDetail({ params }: { params: Promise<{ id: string }> }) {
  await requireViewer();
  const id = toId((await params).id);
  const moto = await db().query.motorcycles.findFirst({
    where: eq(schema.motorcycles.id, id),
    with: {
      client: true,
      intakePhotos: true,
      jobs: { orderBy: [desc(schema.jobs.receivedAt), desc(schema.jobs.id)] },
    },
  });
  if (!moto) notFound();
  const { client } = moto;
  const whatsapp = whatsappUrl(client.phone);

  return (
    <>
      <PageHeader
        title={moto.model}
        back="/admin/motos"
        backLabel="Motos"
        subtitle={
          <>
            {[brandName(moto.brand), moto.year, moto.color].filter(Boolean).join(" · ")} ·{" "}
            <span className="whitespace-nowrap">{formatPlate(moto.plate)}</span>
          </>
        }
        brand={moto.brand}
      />
      <div className="grid grid-cols-1 items-start gap-8 md:grid-cols-2">
        <div className="flex flex-col gap-5">
          <div className="grid gap-3 lg:grid-cols-2">
            <Link href={`/admin/trabajos/nuevo?moto=${id}`} className={buttonClass({ size: "lg" })}>
              <Plus aria-hidden />
              <span className="cap-center">Nuevo trabajo</span>
            </Link>
            {whatsapp && <WhatsAppButton href={whatsapp} />}
          </div>
          <div className="flex flex-col gap-2">
            <Link
              href={`/admin/clientes/${client.id}`}
              className="flex min-h-11 items-center gap-3"
            >
              <UserRound className="size-5 shrink-0 text-accent-text" aria-hidden />
              <span className="min-w-0">
                <span className="block underline decoration-line underline-offset-4">
                  {client.name}
                </span>
                <span className="block text-sm text-muted">{client.phone ?? "Sin teléfono"}</span>
                <span className="block truncate text-sm text-muted">
                  {client.email ?? "Sin mail: no puede ver el historial"}
                </span>
              </span>
            </Link>
            <p className="flex min-h-11 items-center gap-3">
              <Clock className="size-5 shrink-0 text-[#ffd60a]" aria-hidden />
              <span className="text-muted">Próximo service</span>
              <span>{moto.nextServiceDate ? formatDate(moto.nextServiceDate) : "Sin fecha"}</span>
            </p>
          </div>
          <div className="-ml-3 flex gap-2">
            <Link href={`/moto/${moto.plate}`} className={link}>
              <Eye aria-hidden />
              <span className="cap-center">Historial</span>
            </Link>
            <Link href={`/admin/motos/${id}/editar`} className={link}>
              <Pencil aria-hidden />
              <span className="cap-center">Editar</span>
            </Link>
          </div>
        </div>
        <div className="flex min-w-0 flex-col gap-8">
          <Section title="Trabajos" aside={moto.jobs.length}>
            <JobList jobs={moto.jobs} />
          </Section>
          {moto.intakePhotos.length > 0 && (
            <Section title="Foto de ingreso">
              <Gallery
                photos={moto.intakePhotos}
                label="Ingreso al taller"
                actions={Object.fromEntries(
                  moto.intakePhotos.map((photo) => [
                    photo.id,
                    <CoverStar
                      key={photo.id}
                      action={setIntakeCover.bind(null, id, photo.id)}
                      pressed={photo.isCover}
                    />,
                  ]),
                )}
              />
            </Section>
          )}
        </div>
      </div>
    </>
  );
}
