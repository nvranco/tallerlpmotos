"use server";

import { eq, max } from "drizzle-orm";
import { revalidatePath } from "next/cache";
import { db, schema } from "@/db";
import { requireAdmin } from "@/lib/auth";
import type { FormState } from "@/lib/form-state";
import { parseForm, templateSchema } from "@/lib/validation";

const { serviceTemplates } = schema;

export async function saveTemplate(
  id: number | null,
  _prev: FormState,
  formData: FormData,
): Promise<FormState> {
  await requireAdmin();
  const parsed = parseForm(templateSchema, formData);
  if ("state" in parsed) return parsed.state;
  const values = parsed.data;

  if (id) {
    await db().update(serviceTemplates).set(values).where(eq(serviceTemplates.id, id));
  } else {
    const [last] = await db()
      .select({ value: max(serviceTemplates.position) })
      .from(serviceTemplates);
    await db()
      .insert(serviceTemplates)
      .values({ ...values, position: (last?.value ?? 0) + 1 });
  }
  revalidatePath("/admin", "layout");
  return { ok: "Plantilla guardada." };
}

export async function deleteTemplate(id: number): Promise<void> {
  await requireAdmin();
  await db().delete(serviceTemplates).where(eq(serviceTemplates.id, id));
  revalidatePath("/admin", "layout");
}
