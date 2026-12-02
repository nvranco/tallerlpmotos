import type { Metadata } from "next";
import { BikePicker } from "@/components/admin/bike-picker";
import { NewJobForm } from "@/components/admin/new-job-form";
import { PageHeader } from "@/components/admin/page-header";
import { requireViewer } from "@/lib/auth";
import { brandName } from "@/lib/brands";
import { todayIso } from "@/lib/dates";
import { formatPlate } from "@/lib/plate";
import { listMotos, listTemplates } from "@/lib/queries";

export const metadata: Metadata = { title: "Nuevo trabajo" };

export default async function NewJob({
  searchParams,
}: {
  searchParams: Promise<{ moto?: string }>;
}) {
  await requireViewer();
  const motoId = Number((await searchParams).moto);
  const motos = await listMotos();
  const moto = motos.find((m) => m.id === motoId);

  if (!moto) {
    return (
      <div className="mx-auto max-w-lg">
        <PageHeader title="Nuevo trabajo" back="/admin/trabajos" backLabel="Trabajos" />
        <p className="mb-3 text-muted">Elegí la moto.</p>
        <BikePicker
          bikes={motos.map((m) => ({
            id: m.id,
            plate: m.plate,
            name: `${brandName(m.brand)} ${m.model}`,
            client: m.client.name,
            brand: m.brand,
            photoId: m.photoId,
          }))}
        />
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-lg">
      <PageHeader
        title="Nuevo trabajo"
        back={`/admin/motos/${moto.id}`}
        backLabel="Volver"
        subtitle={`${brandName(moto.brand)} ${moto.model} · ${formatPlate(moto.plate)} · ${moto.client.name}`}
      />
      <NewJobForm motorcycleId={moto.id} templates={await listTemplates()} today={todayIso()} />
    </div>
  );
}
