"use server";

import { eq } from "drizzle-orm";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { z } from "zod";
import { db, schema } from "@/db";
import { grantOwnerAccess } from "@/lib/auth";
import type { FormState } from "@/lib/form-state";
import { normalizePlate } from "@/lib/plate";
import { clientIp, consumeAttempt, WINDOW_MINUTES } from "@/lib/rate-limit";
import { safeEqual } from "@/lib/session";

const findMoto = (plate: string) =>
  db().query.motorcycles.findFirst({
    where: eq(schema.motorcycles.plate, plate),
    with: { client: true },
  });

export async function verifyOwner(
  rawPlate: string,
  _prev: FormState,
  formData: FormData,
): Promise<FormState> {
  const plate = normalizePlate(rawPlate);
  const email = String(formData.get("email") ?? "")
    .trim()
    .toLowerCase();
  if (!z.email().safeParse(email).success) {
    return { error: "Ingresá un mail válido.", values: { email } };
  }

  const ip = clientIp(await headers());
  // Dos límites: por persona y por patente (frena intentos repartidos entre varias IPs).
  const byIp = await consumeAttempt(`verify:${ip}:${plate}`, 5);
  const byPlate = await consumeAttempt(`verify-plate:${plate}`, 30);
  if (!byIp || !byPlate) {
    return {
      error: `Demasiados intentos. Probá de nuevo en ${WINDOW_MINUTES} minutos o escribinos por WhatsApp.`,
      values: { email },
    };
  }

  const moto = await findMoto(plate);
  const registered = moto?.client.email?.trim().toLowerCase();
  if (!moto || !registered || !safeEqual(email, registered)) {
    return {
      error:
        "Ese mail no coincide con el registrado para esta patente. Revisalo o escribinos por WhatsApp.",
      values: { email },
    };
  }

  await grantOwnerAccess(moto.id, registered);
  redirect(`/moto/${plate}`);
}
