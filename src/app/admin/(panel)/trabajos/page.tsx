import type { Metadata } from "next";
import { JobsView } from "@/components/admin/jobs-view";
import { requireViewer } from "@/lib/auth";
import { brandName } from "@/lib/brands";
import { formatDate } from "@/lib/dates";
import { jobDate, listJobs, listMotos } from "@/lib/queries";

export const metadata: Metadata = { title: "Trabajos" };

export default async function JobsTab() {
  await requireViewer();
  const [jobs, motos] = await Promise.all([listJobs(), listMotos()]);
  const byId = new Map(motos.map((m) => [m.id, m]));

  return (
    <>
      <h1 className="sr-only">Trabajos</h1>
      <JobsView
        jobs={jobs.flatMap((job) => {
          const moto = byId.get(job.motorcycleId);
          if (!moto) return [];
          return {
            id: job.id,
            title: job.title,
            status: job.status,
            date: formatDate(jobDate(job)),
            bike: `${brandName(moto.brand)} ${moto.model}`,
            plate: moto.plate,
            client: moto.client.name,
            brand: moto.brand,
            photoId: moto.photoId,
          };
        })}
      />
    </>
  );
}
