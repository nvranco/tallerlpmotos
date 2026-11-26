import { count } from "drizzle-orm";
import type { Metadata } from "next";
import { MotoGrid } from "@/components/admin/moto-grid";
import { db, schema } from "@/db";
import { requireAdmin } from "@/lib/auth";
import { brandName } from "@/lib/brands";
import { formatDate } from "@/lib/dates";
import { listMotos } from "@/lib/queries";

export const metadata: Metadata = { title: "Motos" };

export default async function MotosTab() {
  await requireAdmin();
  const [motos, counts] = await Promise.all([
    listMotos(),
    db()
      .select({ id: schema.jobs.motorcycleId, total: count() })
      .from(schema.jobs)
      .groupBy(schema.jobs.motorcycleId),
  ]);
  const totals = new Map(counts.map((c) => [c.id, c.total]));

  return (
    <>
      <h1 className="title-caps mb-4 text-xl">Motos</h1>
      <MotoGrid
        motos={motos.map((m) => ({
          id: m.id,
          plate: m.plate,
          name: `${brandName(m.brand)} ${m.model}`,
          client: m.client.name,
          brand: m.brand,
          photoId: m.photoId,
          jobTitle: m.lastJob?.title ?? null,
          jobDate: m.lastJobDate ? formatDate(m.lastJobDate) : null,
          jobCount: totals.get(m.id) ?? 0,
          inShop: m.inShop,
        }))}
      />
    </>
  );
}
