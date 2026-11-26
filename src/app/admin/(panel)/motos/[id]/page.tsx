import { desc, eq } from "drizzle-orm";
import { Eye, Pencil, Plus } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { JobList } from "@/components/admin/job-list";
import { PageHeader, Panel } from "@/components/admin/page-header";
import { BrandIcon } from "@/components/brand/brand-icon";
import { WhatsAppIcon } from "@/components/icons";
import { PlateBadge } from "@/components/plate";
import { buttonClass } from "@/components/ui/button";
import { db, schema } from "@/db";
import { requireAdmin } from "@/lib/auth";
import { brandName } from "@/lib/brands";
import { formatDate } from "@/lib/dates";
import { toId } from "@/lib/params";
import { whatsappUrl } from "@/lib/whatsapp";

export const metadata: Metadata = { title: "Moto" };

export default async function MotoDetail({ params }: { params: Promise<{ id: string }> }) {
  await requireAdmin();
  const id = toId((await params).id);
  const moto = await db().query.motorcycles.findFirst({
    where: eq(schema.motorcycles.id, id),
    with: {
      client: true,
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
        subtitle={[brandName(moto.brand), moto.year, moto.color].filter(Boolean).join(" · ")}
        actions={<PlateBadge plate={moto.plate} className="shrink-0" />}
      />
      <div className="grid grid-cols-1 items-start gap-4 md:grid-cols-[minmax(0,1fr)_minmax(0,1.4fr)]">
        <div className="flex flex-col gap-4">
          <Link href={`/admin/trabajos/nuevo?moto=${id}`} className={buttonClass({ size: "lg" })}>
            <Plus aria-hidden />
            Nuevo trabajo
          </Link>
          <div className="grid grid-cols-2 gap-2">
            <Link href={`/moto/${moto.plate}`} className={buttonClass({ variant: "secondary" })}>
              <Eye aria-hidden />
              Historial
            </Link>
            <Link
              href={`/admin/motos/${id}/editar`}
              className={buttonClass({ variant: "secondary" })}
            >
              <Pencil aria-hidden />
              Editar
            </Link>
          </div>
          <Panel
            title="Cliente"
            aside={<BrandIcon brand={moto.brand} className="h-5 w-8 brightness-0" />}
          >
            <Link href={`/admin/clientes/${client.id}`} className="block min-h-11">
              <span className="block underline decoration-line underline-offset-4">
                {client.name}
              </span>
              <span className="block text-sm text-muted">{client.phone ?? "Sin teléfono"}</span>
              <span className="block truncate text-sm text-muted">
                {client.email ?? "Sin mail: no puede ver el historial"}
              </span>
            </Link>
            {whatsapp && (
              <a
                href={whatsapp}
                target="_blank"
                rel="noreferrer"
                className={`${buttonClass({ variant: "outline", size: "lg" })} mt-3`}
              >
                <WhatsAppIcon />
                WhatsApp
              </a>
            )}
          </Panel>
          <Panel title="Próximo service">
            <p className="text-lg">
              {moto.nextServiceDate ? formatDate(moto.nextServiceDate) : "Sin fecha"}
            </p>
          </Panel>
        </div>
        <Panel title="Trabajos" aside={<span>{moto.jobs.length}</span>}>
          <JobList jobs={moto.jobs} />
        </Panel>
      </div>
    </>
  );
}
