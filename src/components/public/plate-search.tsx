"use client";

import { LoaderCircle } from "lucide-react";
import { useRouter } from "next/navigation";
import { type FormEvent, useId, useState, useTransition } from "react";
import { Button } from "@/components/ui/button";
import { isValidPlate, normalizePlate } from "@/lib/plate";
import { PlateField } from "./plate-field";
import { stepFormClass } from "./step-field";

export function PlateSearch() {
  const router = useRouter();
  const [plate, setPlate] = useState("");
  const [touched, setTouched] = useState(false);
  const [pending, startTransition] = useTransition();
  const errorId = useId();

  const valid = isValidPlate(plate);
  const showError = touched && !valid;

  function onSubmit(event: FormEvent) {
    event.preventDefault();
    if (!valid) return setTouched(true);
    startTransition(() => router.push(`/moto/${plate}`));
  }

  return (
    <form onSubmit={onSubmit} noValidate className={stepFormClass}>
      <PlateField
        value={plate}
        onValueChange={(next) => setPlate(normalizePlate(next))}
        onBlur={() => setTouched(plate.length > 0)}
        name="patente"
        aria-label="Patente"
        inputMode="text"
        enterKeyHint="search"
        // Se llega a esta pantalla solo para escribir la patente.
        autoFocus
        aria-invalid={showError}
        aria-describedby={showError ? errorId : undefined}
      />
      {showError && (
        <p id={errorId} role="alert" className="text-sm text-accent-text">
          Revisá la patente. Ejemplos: A12 3BCD o 123 ABC.
        </p>
      )}
      <Button type="submit" size="lg" disabled={pending} aria-busy={pending}>
        {pending && <LoaderCircle className="animate-spin" aria-hidden />}
        Buscar
      </Button>
    </form>
  );
}
