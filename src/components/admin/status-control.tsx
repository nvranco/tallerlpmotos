"use client";

import { motion, useReducedMotion } from "motion/react";
import { useEffect, useId, useState } from "react";
import type { JobStatus } from "@/db/schema";
import { cn } from "@/lib/cn";
import { STATUS_LABEL } from "@/lib/labels";

/** El formulario de datos del trabajo: cambiar el estado lo envía y guarda todo junto. */
export const JOB_FORM_ID = "datos-del-trabajo";

/** Semáforo del taller: rojo trabajando, amarillo listo para retirar, verde entregado. */
const LIGHTS: Record<JobStatus, string> = {
  en_taller: "#ff453a",
  finalizado: "#ffd60a",
  entregado: "#30d158",
};

const spring = { type: "spring", stiffness: 420, damping: 34 } as const;

export function StatusControl({ status }: { status: JobStatus }) {
  const [chosen, setChosen] = useState<JobStatus | null>(null);
  const shown = chosen ?? status;
  const thumb = useId();
  const reduce = useReducedMotion();

  // Ya llegó el estado guardado: manda el del servidor.
  useEffect(() => setChosen((current) => (current === status ? null : current)), [status]);

  function change(value: JobStatus) {
    const form = document.getElementById(JOB_FORM_ID);
    if (!(form instanceof HTMLFormElement) || value === shown) return;
    const field = form.elements.namedItem("status");
    if (!(field instanceof HTMLInputElement)) return;
    // Se mueve al instante; si falta un dato, el formulario lo marca y no se mueve.
    if (form.checkValidity()) {
      setChosen(value);
      // El formulario se reinicia al terminar la acción, haya salido bien o mal.
      form.addEventListener("reset", () => setChosen(null), { once: true });
    }
    field.value = value;
    form.requestSubmit();
    field.value = "";
  }

  return (
    <fieldset className="grid max-w-md grid-cols-3 rounded-2xl border border-line bg-surface p-1">
      <legend className="sr-only">Estado del trabajo</legend>
      {(Object.keys(STATUS_LABEL) as JobStatus[]).map((value) => {
        const active = shown === value;
        return (
          <button
            key={value}
            // No es "submit": Enter en un campo no tiene que cambiar el estado.
            type="button"
            aria-pressed={active}
            onClick={() => change(value)}
            className="relative flex min-h-16 flex-col items-center justify-center gap-2 rounded-xl px-1"
          >
            {active && (
              // La misma ficha se desliza de un estado al otro.
              <motion.span
                layoutId={reduce ? undefined : thumb}
                transition={spring}
                className="absolute inset-0 rounded-xl bg-white/10"
              />
            )}
            <motion.span
              aria-hidden
              animate={{ scale: active ? 1 : 0.7, opacity: active ? 1 : 0.35 }}
              transition={reduce ? { duration: 0 } : spring}
              className="relative size-3 rounded-full"
              style={{
                backgroundColor: LIGHTS[value],
                boxShadow: active ? `0 0 12px 2px ${LIGHTS[value]}99` : "none",
              }}
            />
            <span
              className={cn(
                "label-caps relative transition-colors",
                active ? "text-fg" : "text-faint",
              )}
            >
              {STATUS_LABEL[value]}
            </span>
          </button>
        );
      })}
    </fieldset>
  );
}
