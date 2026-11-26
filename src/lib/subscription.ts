import "server-only";
import { eq } from "drizzle-orm";
import { db, schema } from "@/db";

export const findByUnsubscribeToken = (token: string) =>
  db().query.clients.findFirst({ where: eq(schema.clients.unsubscribeToken, token) });

export async function setOptOut(token: string, optOut: boolean) {
  await db()
    .update(schema.clients)
    .set({ emailOptOut: optOut })
    .where(eq(schema.clients.unsubscribeToken, token));
}
