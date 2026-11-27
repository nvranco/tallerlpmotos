"use client";

import { type ComponentProps, useLayoutEffect, useRef } from "react";
import { cn } from "@/lib/cn";
import { controlClass } from "./control-class";

/** Crece junto con el texto: nunca hay que desplazarse adentro del cuadro. */
export function Textarea({ className, onInput, ...props }: ComponentProps<"textarea">) {
  const ref = useRef<HTMLTextAreaElement>(null);

  function fit() {
    const box = ref.current;
    // Donde el navegador ya lo resuelve con CSS (field-sizing) no hay nada que medir.
    if (!box || CSS.supports("field-sizing", "content")) return;
    box.style.height = "auto";
    box.style.height = `${box.scrollHeight + box.offsetHeight - box.clientHeight}px`;
  }

  // En cada dibujado: también cuando el texto cambia sin teclear (plantillas, errores).
  useLayoutEffect(fit);

  return (
    <textarea
      ref={ref}
      onInput={(event) => {
        fit();
        onInput?.(event);
      }}
      className={cn(
        controlClass,
        "field-sizing-content min-h-24 resize-none overflow-hidden py-3 leading-snug",
        className,
      )}
      {...props}
    />
  );
}
