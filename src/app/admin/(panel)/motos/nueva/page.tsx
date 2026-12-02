import type { Metadata } from "next";
import { MotoForm } from "@/components/admin/moto-form";
import { PageHeader } from "@/components/admin/page-header";
import { requireViewer } from "@/lib/auth";
import { listClients } from "@/lib/queries";

export const metadata: Metadata = { title: "Nueva moto" };

export default async function NewMoto({
  searchParams,
}: {
  searchParams: Promise<{ cliente?: string; trabajo?: string }>;
}) {
  await requireViewer();
  const { cliente, trabajo } = await searchParams;
  // Alta desde "Nuevo trabajo": al guardar se sigue con el trabajo.
  const thenJob = trabajo === "1";
  const clients = await listClients();
  return (
    <div className="mx-auto max-w-lg">
      <PageHeader
        title="Nueva moto"
        back={thenJob ? "/admin/trabajos/nuevo" : "/admin/motos"}
        backLabel={thenJob ? "Elegir moto" : "Motos"}
      />
      <MotoForm clients={clients} defaultClientId={Number(cliente) || 0} thenJob={thenJob} />
    </div>
  );
}
