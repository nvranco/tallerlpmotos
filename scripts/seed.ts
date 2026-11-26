/**
 * Datos de demostración. Todas las personas, patentes y teléfonos son ficticios.
 * Se puede correr varias veces: no duplica. `--templates-only` carga solo las plantillas.
 * `--deploy` (Railway): motos de demo solo si SEED_DEMO=1 y la base todavía no tiene motos.
 */
import { randomBytes } from "node:crypto";
import { count, eq } from "drizzle-orm";
import { closeDb, db, schema } from "@/db";
import { addDays, todayIso } from "@/lib/dates";
import { recomputeNextService } from "@/lib/jobs";
import { DEMO_BIKES, TEMPLATES } from "./seed-data";

const { clients, motorcycles, jobs, jobNotes, serviceTemplates } = schema;

async function seedTemplates() {
  const [row] = await db().select({ total: count() }).from(serviceTemplates);
  if (row?.total) return;
  await db()
    .insert(serviceTemplates)
    .values(TEMPLATES.map((t, position) => ({ ...t, position: position + 1 })));
  console.log("Plantillas cargadas.");
}

async function seedDemo() {
  const today = todayIso();
  for (const demo of DEMO_BIKES) {
    const [exists] = await db()
      .select({ id: motorcycles.id })
      .from(motorcycles)
      .where(eq(motorcycles.plate, demo.moto.plate));
    if (exists) continue;

    const [client] = await db()
      .insert(clients)
      .values({ ...demo.client, unsubscribeToken: randomBytes(24).toString("base64url") })
      .returning({ id: clients.id });
    const [moto] = await db()
      .insert(motorcycles)
      .values({ ...demo.moto, clientId: client?.id ?? 0 })
      .returning({ id: motorcycles.id });
    if (!moto) continue;

    for (const { daysAgo, notes, ...data } of demo.jobs) {
      const date = addDays(today, -daysAgo);
      const done = data.status !== "en_taller";
      const [job] = await db()
        .insert(jobs)
        .values({
          ...data,
          motorcycleId: moto.id,
          receivedAt: done ? addDays(date, -1) : date,
          finishedAt: done ? date : null,
          updatedAt: new Date(`${date}T15:00:00Z`),
        })
        .returning({ id: jobs.id });
      if (!job) continue;
      if (notes.length) {
        await db()
          .insert(jobNotes)
          .values(notes.map((body) => ({ jobId: job.id, body })));
      }
    }
    await recomputeNextService(moto.id);
    console.log(`Cargada ${demo.moto.plate}`);
  }
}

async function wantsDemo() {
  if (process.argv.includes("--templates-only")) return false;
  if (!process.argv.includes("--deploy")) return true;
  const [row] = await db().select({ total: count() }).from(motorcycles);
  return process.env.SEED_DEMO === "1" && !row?.total;
}

try {
  await seedTemplates();
  if (await wantsDemo()) await seedDemo();
  console.log("Listo.");
} catch (error) {
  console.error(error);
  process.exitCode = 1;
} finally {
  await closeDb();
}
