import { eq } from "drizzle-orm";
import { Plus } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ClientForm } from "@/components/admin/client-form";
import { MotoThumb } from "@/components/admin/moto-thumb";
import { PageHeader, Panel } from "@/components/admin/page-header";
import { WhatsAppIcon } from "@/components/icons";
import { buttonClass } from "@/components/ui/button";
import { db, schema } from "@/db";
import { requireAdmin } from "@/lib/auth";
import { brandName } from "@/lib/brands";
import { toId } from "@/lib/params";
import { formatPlate } from "@/lib/plate";
import { listMotos } from "@/lib/queries";
import { whatsappUrl } from "@/lib/whatsapp";

export const metadata: Metadata = { title: "Cliente" };

export default async function ClientDetail({ params }: { params: Promise<{ id: string }> }) {
  await requireAdmin();
  const id = toId((await params).id);
  const [client] = await db().select().from(schema.clients).where(eq(schema.clients.id, id));
  if (!client) notFound();
  const motos = (await listMotos()).filter((m) => m.clientId === id);
  const whatsapp = whatsappUrl(client.phone);

  return (
    <>
      <PageHeader
        title={client.name}
        back="/admin"
        backLabel="Clientes"
        subtitle={client.emailOptOut ? "Dado de baja de los avisos por mail" : undefined}
      />
      <div className="grid grid-cols-1 items-start gap-4 md:grid-cols-2">
        <div className="flex flex-col gap-4">
          {whatsapp && (
            <a
              href={whatsapp}
              target="_blank"
              rel="noreferrer"
              className={buttonClass({ size: "lg" })}
            >
              <WhatsAppIcon />
              WhatsApp
            </a>
          )}
          <Panel title="Motos" aside={<span>{motos.length}</span>}>
            <ul className="flex flex-col gap-3">
              {motos.map((m) => (
                <li key={m.id}>
                  <Link href={`/admin/motos/${m.id}`} className="flex items-center gap-3">
                    <MotoThumb
                      photoId={m.photoId}
                      brand={m.brand}
                      className="h-15 w-20 rounded-sm"
                    />
                    <span>
                      <span className="block">
                        {brandName(m.brand)} {m.model}
                      </span>
                      <span className="block text-sm text-muted">{formatPlate(m.plate)}</span>
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
            <Link
              href={`/admin/motos/nueva?cliente=${id}`}
              className={`${buttonClass({ variant: "outline", size: "lg" })} mt-4`}
            >
              <Plus aria-hidden />
              Agregar moto
            </Link>
          </Panel>
        </div>
        <Panel title="Datos">
          <ClientForm client={client} />
        </Panel>
      </div>
    </>
  );
}
