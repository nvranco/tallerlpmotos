"use client";

import type { FormEvent } from "react";
import { stepFieldClass, stepFormClass } from "@/components/public/step-field";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/cn";

/** Para la app instalada (sobre todo en iPhone), que no comparte sesión con el navegador. */
export function AccessForm() {
  function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    // Se lee del formulario: vale también lo pegado antes de que cargara la página.
    const value = String(new FormData(event.currentTarget).get("link") ?? "");
    const token = value.trim().replace(/\/+$/, "").split("/").pop();
    // Navegación completa: la ruta de acceso responde con la cookie de sesión.
    if (token) window.location.assign(`/admin/acceso/${encodeURIComponent(token)}`);
  }

  return (
    // "post": si se envía antes de cargar, el link no queda escrito en la dirección.
    <form method="post" onSubmit={onSubmit} className={stepFormClass}>
      <input
        type="password"
        name="link"
        aria-label="Link de acceso del equipo"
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
