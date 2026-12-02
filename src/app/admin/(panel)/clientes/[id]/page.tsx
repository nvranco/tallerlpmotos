import { eq } from "drizzle-orm";
import { Plus } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ClientForm } from "@/components/admin/client-form";
import { MotoThumb } from "@/components/admin/moto-thumb";
import { PageHeader, Section } from "@/components/admin/page-header";
import { buttonClass } from "@/components/ui/button";
import { WhatsAppButton } from "@/components/whatsapp-button";
import { db, schema } from "@/db";
import { requireViewer } from "@/lib/auth";
import { brandName } from "@/lib/brands";
import { toId } from "@/lib/params";
import { formatPlate } from "@/lib/plate";
import { listMotos } from "@/lib/queries";
import { whatsappUrl } from "@/lib/whatsapp";

export const metadata: Metadata = { title: "Cliente" };

export default async function ClientDetail({ params }: { params: Promise<{ id: string }> }) {
  await requireViewer();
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
      <div className="grid grid-cols-1 items-start gap-8 md:grid-cols-2">
        <div className="flex min-w-0 flex-col gap-8">
          {whatsapp && <WhatsAppButton href={whatsapp} />}
          <Section title="Motos" aside={motos.length}>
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
              className={`${buttonClass({ variant: "ghost" })} mt-2 -ml-3 px-3`}
            >
              <Plus aria-hidden />
              <span className="cap-center">Agregar moto</span>
            </Link>
          </Section>
        </div>
        <Section title="Datos">
          <ClientForm client={client} />
        </Section>
      </div>
    </>
  );
}
