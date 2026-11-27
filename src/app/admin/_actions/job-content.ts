"use server";

import { and, eq } from "drizzle-orm";
import { revalidatePath } from "next/cache";
import { after } from "next/server";
import { db, schema } from "@/db";
import { requireAdmin } from "@/lib/auth";
import type { FormState } from "@/lib/form-state";
import { deleteObject, savePhoto } from "@/lib/storage";
import { noteSchema, parseForm } from "@/lib/validation";
import { findJob, setBikeCover, touch } from "./shared";

const { jobs, jobNotes, jobPhotos } = schema;
const MAX_PHOTO_BYTES = 12 * 1024 * 1024;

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
    const saved = await savePhoto(`jobs/${jobId}`, Buffer.from(await file.arrayBuffer()));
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
  // Solo una foto de este trabajo: un id ajeno o ya borrado no toca la portada actual.
  const [photo] = await db()
    .select({ id: jobPhotos.id })
    .from(jobPhotos)
    .where(and(eq(jobPhotos.id, photoId), eq(jobPhotos.jobId, jobId)));
  if (!photo) return;
  await setBikeCover(job, photo.id);
  await touch(jobId);
}

/** La estrella de la foto de ingreso: vuelve a ser la foto de la moto. */
export async function setIntakeCover(motorcycleId: number, photoId: number): Promise<void> {
  await requireAdmin();
  const [photo] = await db()
    .select({ id: jobPhotos.id })
    .from(jobPhotos)
    .where(and(eq(jobPhotos.id, photoId), eq(jobPhotos.motorcycleId, motorcycleId)));
  if (!photo) return;
  await setBikeCover({ motorcycleId, status: "finalizado" }, photo.id);
  revalidatePath("/admin", "layout");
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
