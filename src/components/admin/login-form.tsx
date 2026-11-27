"use client";

import { useActionState, useId } from "react";
import { signIn } from "@/app/admin/_actions/session";
import { stepFieldClass, stepFormClass } from "@/components/public/step-field";
import { SubmitButton } from "@/components/ui/submit";
import { useFormErrors } from "@/components/ui/use-form-errors";
import { cn } from "@/lib/cn";
import { emptyState } from "@/lib/form-state";

/** Mismo campo blanco y botón que la búsqueda por patente. */
export function LoginForm() {
  const [state, action, pending] = useActionState(signIn, emptyState);
  const { errors, formProps } = useFormErrors(state);
  const errorId = useId();
  const error = errors.password ?? state.error;

  return (
    <form {...formProps} action={action} className={stepFormClass}>
      <input
        type="password"
        name="password"
        aria-label="Contraseña"
        placeholder="Contraseña"
        autoComplete="current-password"
        required
        // Se llega a esta pantalla solo para escribir la contraseña.
        autoFocus
        aria-invalid={Boolean(error)}
        aria-describedby={error ? errorId : undefined}
        className={cn(stepFieldClass, "px-2 text-base")}
      />
      {error && (
        <p id={errorId} role="alert" className="text-sm text-accent-text">
          {error}
        </p>
      )}
      <SubmitButton size="lg" pending={pending}>
        Ingresar
      </SubmitButton>
    </form>
  );
}
