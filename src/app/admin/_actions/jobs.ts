"use server";

import { and, eq } from "drizzle-orm";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { after } from "next/server";
import { db, schema } from "@/db";
import type { JobStatus } from "@/db/schema";
import { requireAdmin } from "@/lib/auth";
import { todayIso } from "@/lib/dates";
import type { FormState } from "@/lib/form-state";
import { recomputeNextService } from "@/lib/jobs";
import { STATUS_LABEL } from "@/lib/labels";
import { deleteObject } from "@/lib/storage";
import { jobSchema, parseForm } from "@/lib/validation";
import { findJob, findTemplates, setBikeCover, withTemplates } from "./shared";

const { jobs, jobPhotos } = schema;

export async function createJob(
  motorcycleId: number,
  _prev: FormState,
  formData: FormData,
): Promise<FormState> {
  await requireAdmin();
  const parsed = parseForm(jobSchema, formData);
  if ("state" in parsed) return parsed.state;

  const templateIds = formData.getAll("template").map(Number).filter(Number.isInteger);
  const templates = await findTemplates(templateIds);

  const [job] = await db()
    .insert(jobs)
    .values({
      ...parsed.data,
      isService: parsed.data.isService || templates.some((t) => t.isService),
      publicSummary: withTemplates(parsed.data.publicSummary, templates),
      finishedAt: null,
      motorcycleId,
    })
    .returning({ id: jobs.id });
  if (!job) return { error: "No se pudo guardar el trabajo." };

  revalidatePath("/admin", "layout");
  redirect(`/admin/trabajos/${job.id}`);
}

export async function updateJob(
  id: number,
  _prev: FormState,
  formData: FormData,
): Promise<FormState> {
  await requireAdmin();
  const job = await findJob(id);
  const parsed = parseForm(jobSchema, formData);
  if ("state" in parsed) return parsed.state;

  const open = job.status === "en_taller";
  const finishedAt = open ? null : (parsed.data.finishedAt ?? job.finishedAt ?? todayIso());
  await db()
    .update(jobs)
    .set({ ...parsed.data, finishedAt, updatedAt: new Date() })
    .where(eq(jobs.id, id));
  await recomputeNextService(job.motorcycleId, job.isService && !parsed.data.isService);
  revalidatePath("/admin", "layout");
  return { ok: "Trabajo guardado." };
}

export async function setStatus(id: number, status: JobStatus): Promise<void> {
  await requireAdmin();
  if (!Object.hasOwn(STATUS_LABEL, status)) return;
  const job = await findJob(id);
  const open = status === "en_taller";
  await db()
    .update(jobs)
    .set({
      status,
      finishedAt: open ? null : (job.finishedAt ?? todayIso()),
      updatedAt: new Date(),
    })
    .where(eq(jobs.id, id));
  if (job.status === "en_taller" && !open) {
    // La portada elegida mientras estaba abierto pasa a ser la que ve el cliente.
    const [cover] = await db()
      .select({ id: jobPhotos.id })
      .from(jobPhotos)
      .where(and(eq(jobPhotos.jobId, id), eq(jobPhotos.isCover, true)));
    if (cover) await setBikeCover({ motorcycleId: job.motorcycleId, status }, cover.id);
  }
  await recomputeNextService(job.motorcycleId, open && job.isService);
  revalidatePath("/admin", "layout");
}

export async function deleteJob(id: number): Promise<void> {
  await requireAdmin();
  const job = await findJob(id);
  const photos = await db().select().from(jobPhotos).where(eq(jobPhotos.jobId, id));
  await db().delete(jobs).where(eq(jobs.id, id));
  after(async () => {
    await Promise.allSettled(
      photos.flatMap((p) => [deleteObject(p.storageKey), deleteObject(p.thumbKey)]),
    );
  });
  await recomputeNextService(job.motorcycleId, job.isService);
  revalidatePath("/admin", "layout");
  redirect(`/admin/motos/${job.motorcycleId}`);
}
