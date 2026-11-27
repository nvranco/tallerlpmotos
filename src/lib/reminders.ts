import "server-only";
import { and, eq, isNotNull } from "drizzle-orm";
import { createElement } from "react";
import { db, schema } from "@/db";
import Reminder, { reminderSubject } from "@/emails/recordatorio";
import { brandName } from "./brands";
import { formatDate, todayIso } from "./dates";
import { bikeInfo, emailLinks, firstName, sendOnce } from "./email";
import { env } from "./env";
import { formatPlate } from "./plate";
import { dueReminder } from "./service-logic";
import { SHOP } from "./shop";
import { whatsappUrl } from "./whatsapp";

const { motorcycles, emailLog } = schema;
const km = (value: number | null | undefined) =>
  value == null ? null : `${new Intl.NumberFormat("es-AR").format(value)} km`;

export async function runReminders({ dryRun = false, today = todayIso() } = {}) {
  const motos = await db().query.motorcycles.findMany({
    where: isNotNull(motorcycles.nextServiceDate),
    with: { client: true, jobs: true },
  });
  const result = { due: 0, sent: 0, skipped: 0 };

  for (const moto of motos) {
    const { client, nextServiceDate: dueDate } = moto;
    if (!dueDate) continue;
    const kind = dueReminder(today, dueDate);
    // Sin aviso hoy, sin mail, dado de baja o con la moto ya en el taller: no se molesta.
    if (!kind || !client.email || client.emailOptOut) continue;
    if (moto.jobs.some((j) => j.status === "en_taller")) continue;

    const [already] = await db()
      .select({ id: emailLog.id })
      .from(emailLog)
      .where(
        and(
          eq(emailLog.motorcycleId, moto.id),
          eq(emailLog.kind, kind),
          eq(emailLog.reference, dueDate),
        ),
      );
    if (already) {
      result.skipped++;
      continue;
    }
    result.due++;
    if (dryRun) {
      console.log(`[dry-run] ${kind} · ${formatPlate(moto.plate)} · vence ${formatDate(dueDate)}`);
      continue;
    }

    const last = moto.jobs
      .filter((j) => j.isService && j.finishedAt)
      .sort((a, b) => (b.finishedAt ?? "").localeCompare(a.finishedAt ?? ""))[0];
    const bike = `${brandName(moto.brand)} ${moto.model}`;
    const plate = formatPlate(moto.plate);
    const sent = await sendOnce(
      { clientId: client.id, motorcycleId: moto.id, kind, reference: dueDate },
      {
        to: client.email,
        subject: reminderSubject(kind, bike),
        unsubscribeToken: client.unsubscribeToken,
        element: createElement(Reminder, {
          ...emailLinks(client.unsubscribeToken),
          kind,
          name: firstName(client.name),
          bike,
          moto: bikeInfo(moto),
          historyUrl: `${env.publicUrl}/moto/${moto.plate}`,
          turnUrl:
            whatsappUrl(SHOP.whatsapp, `Hola! Quiero un turno de service para la ${plate}.`) ?? "",
          dueDate: formatDate(dueDate),
          lastService: last?.finishedAt ? formatDate(last.finishedAt) : null,
          lastKm: km(last?.km),
          nextKm: km(last?.nextServiceKm),
        }),
      },
    );
    if (sent) result.sent++;
  }
  return result;
}
