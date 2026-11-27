"use client";

import { type FormEvent, useState } from "react";
import { stepFieldClass, stepFormClass } from "@/components/public/step-field";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/cn";

/** Para la app instalada (sobre todo en iPhone), que no comparte sesión con el navegador. */
export function AccessForm() {
  const [value, setValue] = useState("");

  function onSubmit(event: FormEvent) {
    event.preventDefault();
    const token = value.trim().replace(/\/+$/, "").split("/").pop();
    // Navegación completa: la ruta de acceso responde con la cookie de sesión.
    if (token) window.location.assign(`/admin/acceso/${encodeURIComponent(token)}`);
  }

  return (
    <form onSubmit={onSubmit} className={stepFormClass}>
      <input
        type="password"
        aria-label="Link de acceso del equipo"
        value={value}
        onChange={(e) => setValue(e.target.value)}
        required
        placeholder="Pegá el link acá"
        autoComplete="off"
        autoCapitalize="none"
        className={cn(stepFieldClass, "px-2 text-base")}
      />
      <Button type="submit" size="lg">
        Ingresar
      </Button>
    </form>
  );
}
