import "server-only";
import { and, eq, inArray, or } from "drizzle-orm";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { db, schema } from "@/db";
import type { JobStatus } from "@/db/schema";

const { jobs, jobPhotos, serviceTemplates } = schema;

export async function findJob(id: number) {
  const [job] = await db().select().from(jobs).where(eq(jobs.id, id));
  if (!job) redirect("/admin/motos");
  return job;
}

/** Marca el trabajo como modificado (define el orden de la lista de motos) y refresca. */
export async function touch(jobId: number) {
  await db().update(jobs).set({ updatedAt: new Date() }).where(eq(jobs.id, jobId));
  revalidatePath("/admin", "layout");
}

/**
 * Deja una foto como portada de la moto. Si es de un trabajo abierto no se borra la que el
 * cliente ya ve: esa se reemplaza recién cuando el trabajo se finaliza.
 */
export async function setBikeCover(
  job: { motorcycleId: number; status: JobStatus },
  photoId: number,
) {
  const open = job.status === "en_taller";
  const sameBike = eq(jobs.motorcycleId, job.motorcycleId);
  const replaced = db()
    .select({ id: jobs.id })
    .from(jobs)
    .where(open ? and(sameBike, eq(jobs.status, "en_taller")) : sameBike);
  const ofJobs = inArray(jobPhotos.jobId, replaced);
  await db().transaction(async (tx) => {
    // La de ingreso solo se reemplaza cuando la nueva ya la ve el cliente.
    await tx
      .update(jobPhotos)
      .set({ isCover: false })
      .where(open ? ofJobs : or(ofJobs, eq(jobPhotos.motorcycleId, job.motorcycleId)));
    await tx.update(jobPhotos).set({ isCover: true }).where(eq(jobPhotos.id, photoId));
  });
}

export async function findTemplates(ids: number[]) {
  if (ids.length === 0) return [];
  return db()
    .select()
    .from(serviceTemplates)
    .where(inArray(serviceTemplates.id, ids))
    .orderBy(serviceTemplates.position);
}

export { withTemplates } from "@/lib/templates";
