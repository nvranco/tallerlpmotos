import { eq } from "drizzle-orm";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { deleteJob } from "@/app/admin/_actions/jobs";
import { JobForm } from "@/components/admin/job-form";
import { NotesPanel, PhotosPanel, TemplatesPanel } from "@/components/admin/job-panels";
import { PageHeader, Section } from "@/components/admin/page-header";
import { StatusControl } from "@/components/admin/status-control";
import { Button } from "@/components/ui/button";
import { ConfirmAction } from "@/components/ui/confirm";
import { db, schema } from "@/db";
import { requireAdmin } from "@/lib/auth";
import { brandName } from "@/lib/brands";
import { toId } from "@/lib/params";
import { formatPlate } from "@/lib/plate";
import { listTemplates } from "@/lib/queries";

export const metadata: Metadata = { title: "Trabajo" };

export default async function JobPage({ params }: { params: Promise<{ id: string }> }) {
  await requireAdmin();
  const id = toId((await params).id);
  const job = await db().query.jobs.findFirst({
    where: eq(schema.jobs.id, id),
    with: {
      motorcycle: { with: { client: true } },
      notes: { orderBy: (n, { asc }) => asc(n.id) },
      photos: { orderBy: (p, { asc }) => asc(p.id) },
    },
  });
  if (!job) notFound();
  const templates = await listTemplates();
  const { motorcycle: moto, notes, photos } = job;

  return (
    <>
      <PageHeader
        title={job.title}
        back={`/admin/motos/${moto.id}`}
        backLabel={`${brandName(moto.brand)} ${moto.model}`}
        subtitle={
          <>
            {moto.client.name} ·{" "}
            <span className="whitespace-nowrap">{formatPlate(moto.plate)}</span>
          </>
        }
        brand={moto.brand}
      />
      <div className="mb-8">
        <StatusControl jobId={id} status={job.status} />
        <p className="mt-2 text-sm text-muted">
          {job.status === "en_taller"
            ? "El cliente lo ve en su historial recién cuando lo finalizás."
            : "Visible en el historial del cliente."}
        </p>
      </div>
      <div className="grid grid-cols-1 items-start gap-8 md:grid-cols-2">
        <div className="flex min-w-0 flex-col gap-8">
          <PhotosPanel job={job} photos={photos} />
          <NotesPanel jobId={id} notes={notes} />
        </div>
        <div className="flex min-w-0 flex-col gap-8">
          <TemplatesPanel jobId={id} templates={templates} />
          <Section title="Datos">
            {/* La key rearma el formulario cuando cambian datos que afectan sus campos. */}
            <JobForm key={`${job.status}-${job.isService}-${job.publicSummary}`} job={job} />
          </Section>
          <ConfirmAction
            title="Borrar trabajo"
            description="Se borran sus comentarios y fotos. No se puede deshacer."
            confirmLabel="Borrar"
            action={deleteJob.bind(null, id)}
            trigger={
              <Button variant="destructive" size="lg">
                Borrar trabajo
              </Button>
            }
          />
        </div>
      </div>
    </>
  );
}
