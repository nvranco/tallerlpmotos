import type { ComponentProps, ReactNode } from "react";
import { cn } from "@/lib/cn";

/** Texto de 17px en los campos: evita el zoom automático de iOS. */
export const controlClass =
  "w-full min-h-12 rounded-md border border-line bg-surface px-3.5 text-base text-fg placeholder:text-faint focus:border-fg/60 aria-invalid:border-accent-text";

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
  return (
    <label className={cn("flex flex-col gap-1.5", className)}>
      <span className="label-caps text-muted">{label}</span>
      {children}
      {error ? (
        <span role="alert" className="text-sm text-accent-text">
          {error}
        </span>
      ) : hint ? (
        <span className="text-sm text-faint">{hint}</span>
      ) : null}
    </label>
  );
}

export function Input({ className, ...props }: ComponentProps<"input">) {
  return <input className={cn(controlClass, className)} {...props} />;
}

export function Textarea({ className, ...props }: ComponentProps<"textarea">) {
  return (
    <textarea className={cn(controlClass, "min-h-24 py-3 leading-snug", className)} {...props} />
  );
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
