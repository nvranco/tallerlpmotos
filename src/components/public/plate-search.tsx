"use client";

import { LoaderCircle } from "lucide-react";
import { useRouter } from "next/navigation";
import { type FormEvent, useId, useState, useTransition } from "react";
import { Button } from "@/components/ui/button";
import { formatPlate, isValidPlate, normalizePlate } from "@/lib/plate";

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
    <form onSubmit={onSubmit} noValidate className="flex flex-col gap-3">
      <label className="flex flex-col gap-3">
        <span className="title-caps text-center text-xl">Escribí la patente</span>
        <input
          value={plate.length > 3 ? formatPlate(plate) : plate}
          onChange={(e) => setPlate(normalizePlate(e.target.value))}
          onBlur={() => setTouched(plate.length > 0)}
          name="patente"
          inputMode="text"
          autoComplete="off"
          autoCapitalize="characters"
          spellCheck={false}
          enterKeyHint="search"
          placeholder="A123 BCD"
          maxLength={9}
          // Se llega a esta pantalla solo para escribir la patente.
          autoFocus
          aria-invalid={showError}
          aria-describedby={showError ? errorId : undefined}
          className="h-16 w-full rounded-md border-t-[10px] border-t-[#0a3a82] bg-white text-center text-xl tracking-[0.18em] text-black uppercase placeholder:text-black/30 aria-invalid:outline-2 aria-invalid:outline-accent-text"
        />
      </label>
      {showError && (
        <p id={errorId} role="alert" className="text-center text-sm text-accent-text">
          Revisá la patente. Ejemplos: A123 BCD o 123 ABC.
        </p>
      )}
      <Button type="submit" size="lg" disabled={pending} aria-busy={pending}>
        {pending && <LoaderCircle className="animate-spin" aria-hidden />}
        Ver historial
      </Button>
    </form>
  );
}
