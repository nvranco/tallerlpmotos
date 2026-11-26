import { ChevronLeft } from "lucide-react";
import Link from "next/link";
import type { ReactNode } from "react";

/** Barra de navegación: volver arriba a la izquierda, título grande y acciones. */
export function PageHeader({
  title,
  back,
  backLabel,
  subtitle,
  actions,
}: {
  title: string;
  back: string;
  backLabel: string;
  subtitle?: ReactNode;
  actions?: ReactNode;
}) {
  return (
    <header className="mb-5">
      <Link
        href={back}
        className="-ml-1.5 inline-flex min-h-11 items-center pr-3 text-muted hover:text-fg"
      >
        <ChevronLeft className="size-6" aria-hidden />
        {backLabel}
      </Link>
      <div className="flex items-end justify-between gap-3">
        <div className="min-w-0">
          <h1 className="title-caps text-2xl break-words">{title}</h1>
          {subtitle && <div className="text-muted">{subtitle}</div>}
        </div>
        {actions}
      </div>
    </header>
  );
}

export function Panel({
  title,
  aside,
  children,
}: {
  title: string;
  aside?: ReactNode;
  children: ReactNode;
}) {
  return (
    <section className="overflow-hidden rounded-md bg-surface">
      <h2 className="label-caps flex items-center justify-between gap-3 bg-strip px-4 py-2.5 text-black">
        <span>{title}</span>
        {aside}
      </h2>
      <div className="p-4">{children}</div>
    </section>
  );
}
