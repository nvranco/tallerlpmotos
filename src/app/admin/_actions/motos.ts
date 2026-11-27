"use server";

import { randomBytes } from "node:crypto";
import { and, eq, ne, or } from "drizzle-orm";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { after } from "next/server";
import { db, schema } from "@/db";
import { requireAdmin } from "@/lib/auth";
import { sendWelcome } from "@/lib/email";
import type { FormState } from "@/lib/form-state";
import { formatPlate } from "@/lib/plate";
import { deleteObject, savePhoto } from "@/lib/storage";
import { clientSchema, motoSchema, parseForm } from "@/lib/validation";

const { clients, motorcycles, jobs, jobPhotos } = schema;

const newToken = () => randomBytes(24).toString("base64url");

async function plateOwner(plate: string, exceptId = 0) {
  const [row] = await db()
    .select({ id: motorcycles.id })
    .from(motorcycles)
    .where(and(eq(motorcycles.plate, plate), ne(motorcycles.id, exceptId)));
  return row;
}

const MAX_PHOTO_BYTES = 12 * 1024 * 1024;
const MISSING_PHOTO = "Sacá o elegí una foto de la moto.";

/** Lo tipeado, sin archivos: vuelve al formulario cuando hay un error. */
const typed = (formData: FormData) =>
  Object.fromEntries(
    [...formData.entries()].flatMap(([k, v]) => (typeof v === "string" ? [[k, v]] : [])),
  );

const photoError = (formData: FormData, message: string): FormState => ({
  error: "Revisá los datos marcados.",
  fields: { photo: message },
  values: typed(formData),
});

const duplicated = (plate: string, formData: FormData): FormState => ({
  error: `La patente ${formatPlate(plate)} ya está cargada.`,
  fields: { plate: "Ya existe" },
  values: typed(formData),
});

/** Alta en una sola pantalla: moto y, si hace falta, el cliente. */
export async function createMoto(_prev: FormState, formData: FormData): Promise<FormState> {
  await requireAdmin();
  const moto = parseForm(motoSchema, formData);
  const clientId = Number(formData.get("clientId") || 0);
  const client = clientId ? null : parseForm(clientSchema, formData);
  const failed = [moto, client].flatMap((r) => (r && "state" in r ? [r.state] : []));
  if (failed.length > 0) {
    return {
      ...failed[0],
      fields: Object.assign({}, ...failed.map((f) => f.fields)),
    };
  }
  if (!("data" in moto)) return {};
  if (await plateOwner(moto.data.plate)) return duplicated(moto.data.plate, formData);

  const file = formData.get("photo");
  if (!(file instanceof File) || file.size === 0) return photoError(formData, MISSING_PHOTO);
  if (file.size > MAX_PHOTO_BYTES) return photoError(formData, "La foto es demasiado pesada.");
  let photo: Awaited<ReturnType<typeof savePhoto>>;
  try {
    photo = await savePhoto("motos", Buffer.from(await file.arrayBuffer()));
  } catch (error) {
    console.error("No se pudo guardar la foto de ingreso", error);
    return photoError(formData, "No pudimos leer esa foto. Probá con otra.");
  }

  const insert = db().transaction(async (tx) => {
    let owner = clientId;
    if (client && "data" in client) {
      const [created] = await tx
        .insert(clients)
        .values({ ...client.data, unsubscribeToken: newToken() })
        .returning({ id: clients.id });
      owner = created?.id ?? 0;
    }
    const [created] = await tx
      .insert(motorcycles)
      .values({ ...moto.data, clientId: owner })
      .returning({ id: motorcycles.id });
    if (!created) throw new Error("No se pudo guardar la moto");
    // La foto de ingreso arranca como foto principal de la moto.
    await tx.insert(jobPhotos).values({ motorcycleId: created.id, ...photo, isCover: true });
    return created.id;
  });
  const id = await insert.catch(async (error) => {
    // Sin moto no queda nadie que use los archivos.
    await Promise.allSettled([deleteObject(photo.storageKey), deleteObject(photo.thumbKey)]);
    throw error;
  });

  after(() => sendWelcome(id));
  revalidatePath("/admin", "layout");
  redirect(
    formData.get("next") === "trabajo" ? `/admin/trabajos/nuevo?moto=${id}` : `/admin/motos/${id}`,
  );
}

export async function updateMoto(
  id: number,
  _prev: FormState,
  formData: FormData,
): Promise<FormState> {
  await requireAdmin();
  const parsed = parseForm(motoSchema, formData);
  if ("state" in parsed) return parsed.state;
  if (await plateOwner(parsed.data.plate, id)) return duplicated(parsed.data.plate, formData);
  const clientId = Number(formData.get("clientId"));
  await db()
    .update(motorcycles)
    .set({ ...parsed.data, ...(clientId ? { clientId } : {}) })
    .where(eq(motorcycles.id, id));
  revalidatePath("/admin", "layout");
  redirect(`/admin/motos/${id}`);
}

export async function updateClient(
  id: number,
  _prev: FormState,
  formData: FormData,
): Promise<FormState> {
  await requireAdmin();
  const parsed = parseForm(clientSchema, formData);
  if ("state" in parsed) return parsed.state;
  await db().update(clients).set(parsed.data).where(eq(clients.id, id));
  const bikes = await db()
    .select({ id: motorcycles.id })
    .from(motorcycles)
    .where(eq(motorcycles.clientId, id));
  // Si recién ahora tiene mail, recibe la bienvenida (no se repite).
  after(async () => {
    for (const bike of bikes) await sendWelcome(bike.id);
  });
  revalidatePath("/admin", "layout");
  return { ok: "Cliente guardado." };
}

export async function deleteMoto(id: number): Promise<void> {
  await requireAdmin();
  // Las de sus trabajos y la de ingreso.
  const photos = await db()
    .select({ key: jobPhotos.storageKey, thumb: jobPhotos.thumbKey })
    .from(jobPhotos)
    .leftJoin(jobs, eq(jobPhotos.jobId, jobs.id))
    .where(or(eq(jobs.motorcycleId, id), eq(jobPhotos.motorcycleId, id)));
  const [moto] = await db()
    .delete(motorcycles)
    .where(eq(motorcycles.id, id))
    .returning({ clientId: motorcycles.clientId });
  after(async () => {
    await Promise.allSettled(photos.flatMap((p) => [deleteObject(p.key), deleteObject(p.thumb)]));
  });

  // Un cliente sin motos se borra junto con sus datos.
  if (moto) {
    const rest = await db()
      .select({ id: motorcycles.id })
      .from(motorcycles)
      .where(eq(motorcycles.clientId, moto.clientId));
    if (rest.length === 0) await db().delete(clients).where(eq(clients.id, moto.clientId));
  }
  revalidatePath("/admin", "layout");
  redirect("/admin/motos");
}
