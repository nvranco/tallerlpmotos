import { notFound, redirect } from "next/navigation";
import { startDemoSession } from "@/lib/auth";
import { env } from "@/lib/env";

/** Entrada a la demo: abre el panel en solo lectura. Con DEMO_ACCESS apagado, el link no existe. */
export async function GET() {
  if (!env.demoAccess) notFound();
  await startDemoSession();
  redirect("/admin");
}
