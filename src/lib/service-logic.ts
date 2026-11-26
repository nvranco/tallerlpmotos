/** Reglas de service: próximo = último service + 12 meses (si vuelve antes, se corre). */
import { addDays, addMonths, REMINDER_DAYS_BEFORE, SERVICE_INTERVAL_MONTHS } from "./dates";

/** Cuántos días después del vencimiento todavía tiene sentido mandar el aviso del día. */
export const DUE_REMINDER_GRACE_DAYS = 7;

export type ReminderKind = "recordatorio_14d" | "recordatorio_dia";

export const nextServiceFrom = (serviceDate: string) =>
  addMonths(serviceDate, SERVICE_INTERVAL_MONTHS);

/**
 * Qué aviso corresponde hoy para un vencimiento dado. Usa ventanas en vez de un día exacto
 * para que un cron que no corrió no haga perder el recordatorio.
 */
export function dueReminder(today: string, nextServiceDate: string): ReminderKind | null {
  const warnFrom = addDays(nextServiceDate, -REMINDER_DAYS_BEFORE);
  if (today >= warnFrom && today < nextServiceDate) return "recordatorio_14d";
  if (today >= nextServiceDate && today <= addDays(nextServiceDate, DUE_REMINDER_GRACE_DAYS)) {
    return "recordatorio_dia";
  }
  return null;
}

/**
 * Nuevo vencimiento de una moto a partir de sus services finalizados.
 * Sin services: si se acaba de revertir uno se limpia; si no, se respeta la fecha cargada a mano.
 */
export function resolveNextService(options: {
  finishedServiceDates: readonly string[];
  current: string | null;
  reverted: boolean;
}): string | null {
  const latest = [...options.finishedServiceDates].sort().at(-1);
  if (latest) return nextServiceFrom(latest);
  return options.reverted ? null : options.current;
}
