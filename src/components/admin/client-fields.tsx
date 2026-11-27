import { Field, Input, Textarea } from "@/components/ui/field";
import type { Client } from "@/db/schema";
import type { FormState } from "@/lib/form-state";

export function ClientFields({
  state,
  errors,
  client,
}: {
  state: FormState;
  errors: Record<string, string>;
  client?: Client;
}) {
  const value = (key: "name" | "phone" | "email" | "notes") =>
    state.values?.[key] ?? client?.[key] ?? "";
  return (
    <>
      <Field label="Nombre" error={errors.name}>
        <Input name="name" required autoComplete="off" defaultValue={value("name")} />
      </Field>
      <Field label="Teléfono (WhatsApp)" error={errors.phone}>
        <Input
          name="phone"
          type="tel"
          inputMode="tel"
          autoComplete="off"
          placeholder="11 1234-5678"
          defaultValue={value("phone")}
        />
      </Field>
      <Field
        label="Mail"
        error={errors.email}
        hint="Con este mail el cliente entra al historial y recibe los avisos."
      >
        <Input
          name="email"
          type="email"
          inputMode="email"
          autoComplete="off"
          autoCapitalize="none"
          defaultValue={value("email")}
        />
      </Field>
      <Field label="Notas internas">
        <Textarea name="notes" rows={2} defaultValue={value("notes")} />
      </Field>
    </>
  );
}
