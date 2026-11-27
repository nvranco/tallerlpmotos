"use server";

import { and, eq, inArray } from "drizzle-orm";
import { after } from "next/server";
import { db, schema } from "@/db";
import { requireAdmin } from "@/lib/auth";
import type { FormState } from "@/lib/form-state";
import { recomputeNextService } from "@/lib/jobs";
import { deleteObject, savePhoto } from "@/lib/storage";
import { noteSchema, parseForm } from "@/lib/validation";
import { findJob, findTemplates, touch, withTemplates } from "./shared";

const { jobs, jobNotes, jobPhotos } = schema;
const MAX_PHOTO_BYTES = 12 * 1024 * 1024;

/** Agrega las tareas de una plantilla al resumen que ve el cliente. */
export async function applyTemplate(jobId: number, templateId: number): Promise<void> {
  await requireAdmin();
  const job = await findJob(jobId);
  const templates = await findTemplates([templateId]);
  if (templates.length === 0) return;
  const isService = job.isService || templates.some((t) => t.isService);
  await db()
    .update(jobs)
    .set({ publicSummary: withTemplates(job.publicSummary, templates), isService })
    .where(eq(jobs.id, jobId));
  await recomputeNextService(job.motorcycleId);
  await touch(jobId);
}

export async function addNote(
  jobId: number,
  _prev: FormState,
  formData: FormData,
): Promise<FormState> {
  await requireAdmin();
  await findJob(jobId);
  const parsed = parseForm(noteSchema, formData);
  if ("state" in parsed) return parsed.state;
  await db().insert(jobNotes).values({ jobId, body: parsed.data.body });
  await touch(jobId);
  return { ok: "Comentario publicado." };
}

export async function deleteNote(jobId: number, noteId: number): Promise<void> {
  await requireAdmin();
  await db()
    .delete(jobNotes)
    .where(and(eq(jobNotes.id, noteId), eq(jobNotes.jobId, jobId)));
  await touch(jobId);
}

/** Recibe de a una foto (ya comprimida en el celular) para no superar el límite de envío. */
export async function uploadPhoto(jobId: number, formData: FormData): Promise<FormState> {
  await requireAdmin();
  await findJob(jobId);
  const file = formData.get("photo");
  if (!(file instanceof File) || file.size === 0) return { error: "No llegó ninguna foto." };
  if (file.size > MAX_PHOTO_BYTES) return { error: "La foto es demasiado pesada." };
  try {
    const saved = await savePhoto(jobId, Buffer.from(await file.arrayBuffer()));
    await db()
      .insert(jobPhotos)
      .values({ jobId, ...saved });
  } catch (error) {
    console.error("No se pudo guardar la foto", error);
    return { error: "No pudimos guardar esa foto. Probá con otra imagen." };
  }
  await touch(jobId);
  return { ok: "Foto guardada." };
}

/** Marca la foto que representa a la moto: la que se ve en grande y en las listas. */
export async function setCoverPhoto(jobId: number, photoId: number): Promise<void> {
  await requireAdmin();
  const job = await findJob(jobId);
  const ofSameBike = db()
    .select({ id: jobs.id })
    .from(jobs)
    .where(eq(jobs.motorcycleId, job.motorcycleId));
  await db().transaction(async (tx) => {
    await tx.update(jobPhotos).set({ isCover: false }).where(inArray(jobPhotos.jobId, ofSameBike));
    await tx
      .update(jobPhotos)
      .set({ isCover: true })
      .where(and(eq(jobPhotos.id, photoId), eq(jobPhotos.jobId, jobId)));
  });
  await touch(jobId);
}

export async function deletePhoto(jobId: number, photoId: number): Promise<void> {
  await requireAdmin();
  const [photo] = await db()
    .delete(jobPhotos)
    .where(and(eq(jobPhotos.id, photoId), eq(jobPhotos.jobId, jobId)))
    .returning();
  if (photo) {
    after(async () => {
      await Promise.allSettled([deleteObject(photo.storageKey), deleteObject(photo.thumbKey)]);
    });
  }
  await touch(jobId);
}
