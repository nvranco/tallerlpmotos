import "server-only";
import { eq, inArray } from "drizzle-orm";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { db, schema } from "@/db";

const { jobs, serviceTemplates } = schema;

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

export async function findTemplates(ids: number[]) {
  if (ids.length === 0) return [];
  return db()
    .select()
    .from(serviceTemplates)
    .where(inArray(serviceTemplates.id, ids))
    .orderBy(serviceTemplates.position);
}

export { withTemplates } from "@/lib/templates";
