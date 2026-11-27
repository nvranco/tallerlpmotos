import { type ComponentProps, cloneElement, isValidElement, type ReactNode, useId } from "react";
import { cn } from "@/lib/cn";
import { controlClass } from "./control-class";

export { controlClass } from "./control-class";
export { Textarea } from "./textarea";

export function Field({
  label,
  hint,
  error,
  children,
  className,
}: {
  label: string;
  hint?: ReactNode;
  error?: string;
  children: ReactNode;
  className?: string;
}) {
  const errorId = useId();
  // El campo se marca en rojo y queda asociado a su explicación.
  const control =
    error && isValidElement<Record<string, unknown>>(children)
      ? cloneElement(children, { "aria-invalid": true, "aria-describedby": errorId })
      : children;
  return (
    <label className={cn("flex flex-col gap-1.5", className)}>
      <span className={cn("label-caps", error ? "text-accent-text" : "text-muted")}>{label}</span>
      {/* Arriba del campo: se ve aunque el teclado tape lo de abajo. */}
      {error && (
        <span id={errorId} role="alert" className="text-sm text-accent-text">
          {error}
        </span>
      )}
      {control}
      {hint && !error ? <span className="text-sm text-faint">{hint}</span> : null}
    </label>
  );
}

export function Input({ className, ...props }: ComponentProps<"input">) {
  return <input className={cn(controlClass, className)} {...props} />;
}

export function Select({ className, ...props }: ComponentProps<"select">) {
  return <select className={cn(controlClass, "pr-8", className)} {...props} />;
}

export function Checkbox({
  label,
  className,
  ...props
}: ComponentProps<"input"> & { label: ReactNode }) {
  return (
    <label className={cn("flex min-h-11 cursor-pointer items-center gap-3", className)}>
      <input type="checkbox" className="size-5 shrink-0 accent-accent" {...props} />
      <span>{label}</span>
    </label>
  );
}

export function FormMessage({ state }: { state: { error?: string; ok?: string } }) {
  if (state.error) {
    return (
      <p role="alert" className="rounded-md bg-accent/20 px-3.5 py-3 text-sm text-fg">
        {state.error}
      </p>
    );
  }
  if (state.ok) {
    return (
      <p role="status" className="rounded-md bg-ok/15 px-3.5 py-3 text-sm text-fg">
        {state.ok}
      </p>
    );
  }
  return null;
}
