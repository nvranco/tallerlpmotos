"use client";

import { Lock } from "lucide-react";
import { useActionState } from "react";
import { verifyOwner } from "@/app/(public)/moto/[plate]/actions";
import { Field, FormMessage, Input } from "@/components/ui/field";
import { SubmitButton } from "@/components/ui/submit";
import { emptyState } from "@/lib/form-state";

export function VerifyForm({ plate }: { plate: string }) {
  const [state, action, pending] = useActionState(verifyOwner.bind(null, plate), emptyState);
  return (
    <form action={action} className="flex flex-col gap-4 p-4">
      <p className="flex gap-3 text-sm text-muted">
        <Lock className="size-5 shrink-0 text-accent-text" aria-hidden />
        Para que tus datos no queden públicos, ingresá el mail que dejaste en el taller.
      </p>
      <Field label="Tu mail">
        <Input
          type="email"
          name="email"
          autoComplete="email"
          inputMode="email"
          autoCapitalize="none"
          required
          placeholder="nombre@mail.com"
          defaultValue={state.values?.email}
          aria-invalid={Boolean(state.error)}
        />
      </Field>
      <FormMessage state={state} />
      <SubmitButton size="lg" pending={pending}>
        Ver historial
      </SubmitButton>
    </form>
  );
}
