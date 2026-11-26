import { z } from "zod";
import { isBrandSlug } from "./brands";
import { isIsoDate } from "./dates";
import type { FormState } from "./form-state";
import { isValidPlate, normalizePlate } from "./plate";

const text = (max: number) => z.string().trim().max(max, `Máximo ${max} caracteres`);
const required = (max: number) => text(max).min(1, "Completá este dato");
const optional = (max: number) => text(max).transform((v) => v || null);

const optionalInt = (min: number, max: number) =>
  z
    .string()
    .trim()
    .transform((v, ctx) => {
      if (!v) return null;
      const n = Number(v.replace(/\./g, ""));
      if (!Number.isInteger(n) || n < min || n > max) {
        ctx.addIssue({ code: "custom", message: "Número inválido" });
        return z.NEVER;
      }
      return n;
    });

const date = z.string().refine(isIsoDate, "Fecha inválida");
const optionalDate = z
  .string()
  .refine((v) => !v || isIsoDate(v), "Fecha inválida")
  .transform((v) => v || null);

const checkbox = z
  .string()
  .optional()
  .transform((v) => v === "on");

export const clientSchema = z.object({
  name: required(80),
  phone: optional(40),
  email: z
    .string()
    .trim()
    .toLowerCase()
    .refine((v) => !v || z.email().safeParse(v).success, "Mail inválido")
    .transform((v) => v || null),
  notes: optional(1000),
});

export const motoSchema = z.object({
  plate: z.string().refine(isValidPlate, "Patente inválida").transform(normalizePlate),
  brand: z.string().refine(isBrandSlug, "Elegí una marca"),
  model: required(60),
  year: optionalInt(1900, 2100),
  color: optional(30),
  nextServiceDate: optionalDate,
});

export const jobSchema = z.object({
  title: required(90),
  receivedAt: date,
  finishedAt: optionalDate.optional().transform((v) => v ?? null),
  km: optionalInt(0, 2_000_000),
  nextServiceKm: optionalInt(0, 2_000_000)
    .optional()
    .transform((v) => v ?? null),
  isService: checkbox,
  publicSummary: optional(1500)
    .optional()
    .transform((v) => v ?? null),
  internalNotes: optional(3000)
    .optional()
    .transform((v) => v ?? null),
});

export const noteSchema = z.object({ body: required(1500) });

export const templateSchema = z.object({
  name: required(80),
  isService: checkbox,
  checklist: text(2000).transform((v) =>
    v
      .split("\n")
      .map((line) => line.trim())
      .filter(Boolean),
  ),
});

/** Valida un FormData y arma el estado de error que entienden los formularios. */
export function parseForm<T extends z.ZodType>(
  schema: T,
  formData: FormData,
): { data: z.output<T> } | { state: FormState } {
  const values: Record<string, string> = {};
  for (const [key, value] of formData.entries()) {
    if (typeof value === "string" && !key.startsWith("$")) values[key] = value;
  }
  const shape = "shape" in schema ? Object.keys(schema.shape as object) : [];
  const input = { ...Object.fromEntries(shape.map((k) => [k, values[k]])), ...values };
  // Los checkboxes sin marcar no llegan; el resto de los campos faltantes son texto vacío.
  const result = schema.safeParse(input);
  if (result.success) return { data: result.data };
  const fields: Record<string, string> = {};
  for (const issue of result.error.issues) {
    fields[String(issue.path[0])] ??= issue.message;
  }
  return { state: { error: "Revisá los datos marcados.", fields, values } };
}
