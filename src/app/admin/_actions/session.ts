"use server";

import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { endAdminSession, startAdminSession } from "@/lib/auth";
import { env } from "@/lib/env";
import type { FormState } from "@/lib/form-state";
import { clearAttempts, clientIp, consumeAttempt, WINDOW_MINUTES } from "@/lib/rate-limit";
import { safeEqual } from "@/lib/session";

/** Ingreso al panel con la contraseña del taller. */
export async function signIn(_prev: FormState, formData: FormData): Promise<FormState> {
  const expected = env.adminPassword;
  if (!expected) return { error: "Todavía no está configurada la contraseña del taller." };

  // Dos límites: por persona y en total, contra intentos repartidos entre varias IPs.
  const own = `admin:${clientIp(await headers())}`;
  const allowed = (await consumeAttempt(own, 8)) && (await consumeAttempt("admin-total", 60));
  if (!allowed) {
    return { error: `Demasiados intentos. Probá de nuevo en ${WINDOW_MINUTES} minutos.` };
  }
  const typed = String(formData.get("password") ?? "").trim();
  if (!safeEqual(typed, expected)) return { error: "La contraseña no es correcta." };

  await clearAttempts(own);
  await startAdminSession(expected);
  redirect("/admin");
}

export async function signOut(): Promise<void> {
  await endAdminSession();
  redirect("/");
}
