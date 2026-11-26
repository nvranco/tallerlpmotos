/** Cron diario de Railway (12:00 UTC = 9 h en Argentina). `--dry-run` solo lista. */
import { closeDb } from "@/db";
import { runReminders } from "@/lib/reminders";

try {
  const dryRun = process.argv.includes("--dry-run");
  const result = await runReminders({ dryRun });
  console.log(
    `Recordatorios: ${result.due} para enviar, ${result.sent} enviados, ${result.skipped} ya avisados.`,
  );
} catch (error) {
  console.error(error);
  process.exitCode = 1;
} finally {
  await closeDb();
}
