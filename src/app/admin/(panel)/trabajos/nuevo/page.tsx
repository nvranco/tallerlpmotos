import { Plus } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { BikePicker } from "@/components/admin/bike-picker";
import { NewJobForm } from "@/components/admin/new-job-form";
import { PageHeader } from "@/components/admin/page-header";
import { buttonClass } from "@/components/ui/button";
import { requireAdmin } from "@/lib/auth";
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
  await requireAdmin();
  const motoId = Number((await searchParams).moto);
  const motos = await listMotos();
  const moto = motos.find((m) => m.id === motoId);

  if (!moto) {
    return (
      <div className="mx-auto max-w-lg">
        <PageHeader title="Nuevo trabajo" back="/admin/motos" backLabel="Motos" />
        <Link
          href="/admin/motos/nueva"
          className={`${buttonClass({ variant: "outline", size: "lg" })} mb-4`}
        >
          <Plus aria-hidden />
          Es una moto nueva
        </Link>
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
