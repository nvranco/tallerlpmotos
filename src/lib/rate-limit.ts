import "server-only";
import { and, eq, gt, lt, sql } from "drizzle-orm";
import { db, schema } from "@/db";

export const WINDOW_MINUTES = 15;

export function clientIp(headers: Headers): string {
  return (
    headers.get("x-real-ip") || headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "local"
  );
}

/** Registra un intento y devuelve false si ya se pasó el máximo en la ventana. */
export async function consumeAttempt(key: string, max: number): Promise<boolean> {
  const since = new Date(Date.now() - WINDOW_MINUTES * 60_000);
  const { verifyAttempts } = schema;

  await db().delete(verifyAttempts).where(lt(verifyAttempts.createdAt, since));
  await db().insert(verifyAttempts).values({ key });
  const [row] = await db()
    .select({ count: sql<number>`count(*)::int` })
    .from(verifyAttempts)
    .where(and(eq(verifyAttempts.key, key), gt(verifyAttempts.createdAt, since)));

  return (row?.count ?? 0) <= max;
}
