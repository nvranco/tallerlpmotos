"use client";

import { useActionState, useId } from "react";
import { verifyOwner } from "@/app/(public)/moto/[plate]/actions";
import { SubmitButton } from "@/components/ui/submit";
import { cn } from "@/lib/cn";
import { emptyState } from "@/lib/form-state";
import { stepFieldClass, stepFormClass } from "./step-field";

export function VerifyForm({ plate }: { plate: string }) {
  const [state, action, pending] = useActionState(verifyOwner.bind(null, plate), emptyState);
  const errorId = useId();
  return (
    <form action={action} className={stepFormClass}>
      <input
        type="email"
        name="email"
        aria-label="Tu mail"
        autoComplete="email"
        inputMode="email"
        autoCapitalize="none"
        required
        // Se llega a esta pantalla solo para escribir el mail.
        autoFocus
        placeholder="nombre@mail.com"
        defaultValue={state.values?.email}
        aria-invalid={Boolean(state.error)}
        aria-describedby={state.error ? errorId : undefined}
        className={cn(stepFieldClass, "px-2 text-base")}
      />
      {state.error && (
        <p id={errorId} role="alert" className="text-sm text-accent-text">
          {state.error}
        </p>
      )}
      <SubmitButton size="lg" pending={pending}>
        Mi moto
      </SubmitButton>
    </form>
  );
}
