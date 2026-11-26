import "server-only";
import { and, eq, inArray, isNotNull } from "drizzle-orm";
import { db, schema } from "@/db";
import { resolveNextService } from "./service-logic";

/** Recalcula el próximo service después de cualquier cambio en los trabajos de una moto. */
export async function recomputeNextService(motorcycleId: number, reverted = false) {
  const { jobs, motorcycles } = schema;
  const [moto] = await db()
    .select({ current: motorcycles.nextServiceDate })
    .from(motorcycles)
    .where(eq(motorcycles.id, motorcycleId));
  if (!moto) return;

  const services = await db()
    .select({ finishedAt: jobs.finishedAt })
    .from(jobs)
    .where(
      and(
        eq(jobs.motorcycleId, motorcycleId),
        eq(jobs.isService, true),
        inArray(jobs.status, ["finalizado", "entregado"]),
        isNotNull(jobs.finishedAt),
      ),
    );

  const next = resolveNextService({
    finishedServiceDates: services.flatMap((s) => (s.finishedAt ? [s.finishedAt] : [])),
    current: moto.current,
    reverted,
  });

  if (next !== moto.current) {
    await db()
      .update(motorcycles)
      .set({ nextServiceDate: next })
      .where(eq(motorcycles.id, motorcycleId));
  }
}
