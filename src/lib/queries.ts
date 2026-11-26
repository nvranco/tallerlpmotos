import "server-only";
import { asc, desc } from "drizzle-orm";
import { cache } from "react";
import { db, schema } from "@/db";
import type { Client, Job, Motorcycle } from "@/db/schema";

export interface MotoSummary extends Motorcycle {
  client: Client;
  /** Trabajo con actividad más reciente. */
  lastJob: Job | null;
  lastJobDate: string | null;
  /** Foto más nueva de cualquier trabajo, para la miniatura. */
  photoId: number | null;
  inShop: boolean;
}

export const jobDate = (job: Pick<Job, "finishedAt" | "receivedAt">) =>
  job.finishedAt ?? job.receivedAt;

const byRecency = (a: Job, b: Job) =>
  jobDate(b).localeCompare(jobDate(a)) || b.updatedAt.getTime() - a.updatedAt.getTime();

/** Todas las motos, ordenadas por último trabajo (las que no tienen, al final). */
export const listMotos = cache(async (): Promise<MotoSummary[]> => {
  const rows = await db().query.motorcycles.findMany({
    with: {
      client: true,
      jobs: { with: { photos: { columns: { id: true } } } },
    },
    orderBy: desc(schema.motorcycles.createdAt),
  });

  return rows
    .map(({ jobs, ...moto }) => {
      const sorted = [...jobs].sort(byRecency);
      const photoId = sorted.flatMap((j) => j.photos.map((p) => p.id).sort((a, b) => b - a))[0];
      const last = sorted[0];
      return {
        ...moto,
        lastJob: last ?? null,
        lastJobDate: last ? jobDate(last) : null,
        photoId: photoId ?? null,
        inShop: jobs.some((j) => j.status === "en_taller"),
      };
    })
    .sort((a, b) => {
      if (a.lastJob && b.lastJob) return byRecency(a.lastJob, b.lastJob);
      return Number(Boolean(b.lastJob)) - Number(Boolean(a.lastJob));
    });
});

export const listClients = cache(() =>
  db().query.clients.findMany({ orderBy: asc(schema.clients.name) }),
);

export const listTemplates = () =>
  db()
    .select()
    .from(schema.serviceTemplates)
    .orderBy(asc(schema.serviceTemplates.position), asc(schema.serviceTemplates.id));
