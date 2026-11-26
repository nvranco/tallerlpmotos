import "server-only";
import { notFound } from "next/navigation";

/** "12" → 12. Cualquier otra cosa es un 404 (y no llega a la base). */
export function toId(value: string): number {
  const id = Number(value);
  if (!/^\d{1,9}$/.test(value) || id <= 0) notFound();
  return id;
}
