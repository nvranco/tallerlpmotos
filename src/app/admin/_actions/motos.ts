"use server";

import { randomBytes } from "node:crypto";
import { and, eq, ne } from "drizzle-orm";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { after } from "next/server";
import { db, schema } from "@/db";
import { requireAdmin } from "@/lib/auth";
import { sendWelcome } from "@/lib/email";
import type { FormState } from "@/lib/form-state";
import { formatPlate } from "@/lib/plate";
import { deleteObject } from "@/lib/storage";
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

const duplicated = (plate: string, formData: FormData): FormState => ({
  error: `La patente ${formatPlate(plate)} ya está cargada.`,
  fields: { plate: "Ya existe" },
  values: Object.fromEntries([...formData.entries()].map(([k, v]) => [k, String(v)])),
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

  const id = await db().transaction(async (tx) => {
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
    return created.id;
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
  const photos = await db()
    .select({ key: jobPhotos.storageKey, thumb: jobPhotos.thumbKey })
    .from(jobPhotos)
    .innerJoin(jobs, eq(jobPhotos.jobId, jobs.id))
    .where(eq(jobs.motorcycleId, id));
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
