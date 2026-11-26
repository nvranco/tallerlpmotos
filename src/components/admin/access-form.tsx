"use client";

import { type FormEvent, useState } from "react";
import { Button } from "@/components/ui/button";
import { Field, Input } from "@/components/ui/field";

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
    <form onSubmit={onSubmit} className="flex flex-col gap-3">
      <Field label="Link de acceso del equipo">
        <Input
          type="password"
          value={value}
          onChange={(e) => setValue(e.target.value)}
          placeholder="Pegá el link acá"
          autoComplete="off"
          autoCapitalize="none"
        />
      </Field>
      <Button type="submit" size="lg" disabled={!value.trim()}>
        Ingresar
      </Button>
    </form>
  );
}
