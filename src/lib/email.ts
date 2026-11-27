import "server-only";
import { and, eq } from "drizzle-orm";
import { createElement, type ReactElement } from "react";
import { render } from "react-email";
import { Resend } from "resend";
import { db, schema } from "@/db";
import type { Motorcycle } from "@/db/schema";
import Welcome from "@/emails/bienvenida";
import { brandName } from "./brands";
import { todayIso } from "./dates";
import { env } from "./env";
import { formatPlate } from "./plate";

const { emailLog, motorcycles } = schema;

export const firstName = (name: string) => name.trim().split(/\s+/)[0] ?? name;

/** Datos de la moto que muestran los mails. */
export const bikeInfo = (moto: Motorcycle) => ({
  brand: moto.brand,
  model: moto.model,
  year: moto.year,
  color: moto.color,
  plate: formatPlate(moto.plate),
});

export const emailLinks = (token: string) => ({
  baseUrl: env.publicUrl,
  unsubscribeUrl: `${env.publicUrl}/baja/${token}`,
});

interface Message {
  to: string;
  subject: string;
  element: ReactElement;
  unsubscribeToken: string;
}

async function send({ to, subject, element, unsubscribeToken }: Message): Promise<boolean> {
  const key = env.resendApiKey;
  if (!key) {
    console.log(`[mail sin enviar: falta RESEND_API_KEY] ${subject}`);
    return false;
  }
  const [html, text] = await Promise.all([render(element), render(element, { plainText: true })]);
  const { error } = await new Resend(key).emails.send({
    from: env.emailFrom,
    to,
    subject,
    html,
    text,
    headers: {
      "List-Unsubscribe": `<${env.publicUrl}/api/baja/${unsubscribeToken}>`,
      "List-Unsubscribe-Post": "List-Unsubscribe=One-Click",
    },
  });
  if (error) {
    // Sin dirección en el log: es un dato personal.
    console.error(`No se pudo enviar "${subject}": ${error.name} ${error.message}`);
    return false;
  }
  return true;
}

/**
 * Envía una sola vez por (moto, tipo, referencia). Primero reserva el registro para que dos
 * procesos no manden el mismo mail; si el envío falla, lo libera para reintentar.
 */
export async function sendOnce(
  log: typeof emailLog.$inferInsert,
  message: Message,
): Promise<boolean> {
  const [reserved] = await db()
    .insert(emailLog)
    .values(log)
    .onConflictDoNothing()
    .returning({ id: emailLog.id });
  if (!reserved) return false;
  let sent = false;
  try {
    sent = await send(message);
  } finally {
    if (!sent) await db().delete(emailLog).where(eq(emailLog.id, reserved.id));
  }
  return sent;
}

export async function sendWelcome(motorcycleId: number): Promise<void> {
  try {
    const moto = await db().query.motorcycles.findFirst({
      where: eq(motorcycles.id, motorcycleId),
      with: { client: true },
    });
    const client = moto?.client;
    if (!moto || !client?.email || client.emailOptOut) return;

    const [already] = await db()
      .select({ id: emailLog.id })
      .from(emailLog)
      .where(and(eq(emailLog.motorcycleId, moto.id), eq(emailLog.kind, "bienvenida")));
    if (already) return;

    const bike = `${brandName(moto.brand)} ${moto.model}`;
    await sendOnce(
      { clientId: client.id, motorcycleId: moto.id, kind: "bienvenida", reference: todayIso() },
      {
        to: client.email,
        subject: `El historial de tu ${bike} ya está disponible`,
        unsubscribeToken: client.unsubscribeToken,
        element: createElement(Welcome, {
          ...emailLinks(client.unsubscribeToken),
          name: firstName(client.name),
          bike,
          moto: bikeInfo(moto),
          historyUrl: `${env.publicUrl}/moto/${moto.plate}`,
        }),
      },
    );
  } catch (error) {
    console.error("Falló el mail de bienvenida", error);
  }
}
