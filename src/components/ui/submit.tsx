"use client";

import { LoaderCircle } from "lucide-react";
import type { ComponentProps, ReactNode } from "react";
import { useFormStatus } from "react-dom";
import { Button, type ButtonStyle } from "./button";

/** Botón de envío con estado de carga (feedback inmediato). */
export function SubmitButton({
  children,
  pending: forced,
  ...props
}: ComponentProps<"button"> & ButtonStyle & { children: ReactNode; pending?: boolean }) {
  const status = useFormStatus();
  const pending = forced ?? status.pending;
  return (
    <Button type="submit" {...props} disabled={pending || props.disabled} aria-busy={pending}>
      {pending && <LoaderCircle className="animate-spin" aria-hidden />}
      {children}
    </Button>
  );
}
