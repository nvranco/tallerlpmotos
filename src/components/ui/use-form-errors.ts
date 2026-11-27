"use client";

import { type FormEvent, useEffect, useRef, useState } from "react";
import type { FormState } from "@/lib/form-state";

/** Qué decir cuando falta cada campo, según su `name`. */
const MISSING: Record<string, string> = {
  plate: "Escribí la patente. Ejemplo: A12 3BCD.",
  brand: "Elegí la marca.",
  model: "Escribí el modelo. Ejemplo: CG 150 Titan.",
  name: "Escribí el nombre.",
  title: "Escribí qué hay que hacer.",
  receivedAt: "Elegí la fecha de ingreso.",
  body: "Escribí el comentario.",
  photo: "Sacá o elegí una foto de la moto.",
  password: "Escribí la contraseña.",
};

type Control = HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement;

const isControl = (element: unknown): element is Control =>
  element instanceof HTMLInputElement ||
  element instanceof HTMLSelectElement ||
  element instanceof HTMLTextAreaElement;

function explain(control: Control) {
  const { validity, name, type } = control;
  if (validity.valueMissing) return MISSING[name] ?? "Completá este campo.";
  if (type === "email") return "Revisá el mail. Ejemplo: nombre@mail.com.";
  if (type === "date") return "Revisá la fecha.";
  return "Revisá este dato.";
}

/** Sube hasta el primer campo marcado y deja el cursor ahí. */
function revealFirst(form: HTMLFormElement | null) {
  const first = form?.querySelector<HTMLElement>('[aria-invalid="true"]');
  if (!first) return;
  const calm = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  first.focus({ preventScroll: true });
  first.scrollIntoView({ block: "center", behavior: calm ? "auto" : "smooth" });
}

/**
 * Reemplaza el globito del navegador: marca los campos en rojo, explica qué falta y lleva
 * hasta el primero. Muestra igual los errores que devuelve el servidor.
 */
export function useFormErrors(state: FormState) {
  const ref = useRef<HTMLFormElement>(null);
  const pending = useRef(false);
  const [errors, setErrors] = useState<Record<string, string>>({});

  useEffect(() => {
    pending.current = Boolean(state.fields);
    setErrors(state.fields ?? {});
  }, [state]);

  // Después de dibujar las marcas. `errors` es lo que avisa que ya están en pantalla.
  useEffect(() => {
    if (!pending.current) return;
    pending.current = false;
    revealFirst(ref.current);
  }, [errors]);

  function onSubmit(event: FormEvent<HTMLFormElement>) {
    const found: Record<string, string> = {};
    for (const element of event.currentTarget.elements) {
      if (isControl(element) && element.willValidate && !element.validity.valid) {
        found[element.name] ??= explain(element);
      }
    }
    if (Object.keys(found).length === 0) return;
    // Cancela el envío: la acción del formulario no llega a ejecutarse.
    event.preventDefault();
    pending.current = true;
    setErrors(found);
  }

  /** La marca se va apenas el campo queda bien. */
  function onInput(event: FormEvent<HTMLFormElement>) {
    const { target } = event;
    if (!isControl(target) || !errors[target.name] || !target.validity.valid) return;
    setErrors(({ [target.name]: _fixed, ...rest }) => rest);
  }

  return { errors, formProps: { ref, noValidate: true, onSubmit, onInput } };
}
