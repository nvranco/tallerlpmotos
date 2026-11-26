import type { Metadata } from "next";
import { MotoForm } from "@/components/admin/moto-form";
import { PageHeader } from "@/components/admin/page-header";
import { requireAdmin } from "@/lib/auth";
import { listClients } from "@/lib/queries";

export const metadata: Metadata = { title: "Nueva moto" };

export default async function NewMoto({
  searchParams,
}: {
  searchParams: Promise<{ cliente?: string }>;
}) {
  await requireAdmin();
  const { cliente } = await searchParams;
  const clients = await listClients();
  return (
    <div className="mx-auto max-w-lg">
      <PageHeader title="Nueva moto" back="/admin/motos" backLabel="Motos" />
      <MotoForm clients={clients} defaultClientId={Number(cliente) || 0} />
    </div>
  );
}
