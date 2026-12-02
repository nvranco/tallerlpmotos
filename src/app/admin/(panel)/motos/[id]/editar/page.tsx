import { eq } from "drizzle-orm";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { deleteMoto } from "@/app/admin/_actions/motos";
import { MotoForm } from "@/components/admin/moto-form";
import { PageHeader } from "@/components/admin/page-header";
import { Button } from "@/components/ui/button";
import { ConfirmAction } from "@/components/ui/confirm";
import { db, schema } from "@/db";
import { requireViewer } from "@/lib/auth";
import { toId } from "@/lib/params";
import { formatPlate } from "@/lib/plate";
import { listClients } from "@/lib/queries";

export const metadata: Metadata = { title: "Editar moto" };

export default async function EditMoto({ params }: { params: Promise<{ id: string }> }) {
  await requireViewer();
  const id = toId((await params).id);
  const [moto] = await db().select().from(schema.motorcycles).where(eq(schema.motorcycles.id, id));
  if (!moto) notFound();
  const clients = await listClients();

  return (
    <div className="mx-auto max-w-lg">
      <PageHeader title="Editar moto" back={`/admin/motos/${id}`} backLabel="Volver" />
      <MotoForm moto={moto} clients={clients} />
      <div className="mt-8 border-t border-line pt-4">
        <ConfirmAction
          title="Borrar moto"
          description={`Se borran ${formatPlate(moto.plate)}, sus trabajos y sus fotos. Si es la única moto del cliente, también se borran sus datos. No se puede deshacer.`}
          confirmLabel="Borrar"
          action={deleteMoto.bind(null, id)}
          trigger={
            <Button variant="destructive" size="lg">
              Borrar moto
            </Button>
          }
        />
      </div>
    </div>
  );
}
