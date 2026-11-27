import { ChevronLeft } from "lucide-react";
import Link from "next/link";
import type { ReactNode } from "react";
import { BrandIcon } from "@/components/brand/brand-icon";
import { cn } from "@/lib/cn";

/** Barra de navegación: volver arriba a la izquierda y título grande, con la marca a la derecha. */
export function PageHeader({
  title,
  back,
  backLabel,
  subtitle,
  brand,
}: {
  title: string;
  back: string;
  backLabel: string;
  subtitle?: ReactNode;
  brand?: string;
}) {
  return (
    <header className="mb-6">
      <Link
        href={back}
        className="-ml-1.5 inline-flex min-h-11 items-center pr-3 text-muted hover:text-fg"
      >
        <ChevronLeft className="size-6" aria-hidden />
        {backLabel}
      </Link>
      <div className="flex items-center justify-between gap-4">
        <div className="min-w-0">
          <h1 className="title-caps text-2xl break-words">{title}</h1>
          {subtitle && <p className="text-muted">{subtitle}</p>}
        </div>
        {brand && <BrandIcon brand={brand} className="h-16 w-24 shrink-0 object-right" />}
      </div>
    </header>
  );
}

/** Bloque con título chico y una línea: separa contenido sin encerrarlo en una caja. */
export function Section({
  title,
  aside,
  children,
  className,
}: {
  title: string;
  aside?: ReactNode;
  children: ReactNode;
  className?: string;
}) {
  return (
    <section className={cn("min-w-0", className)}>
      <div className="flex min-h-9 items-center justify-between gap-3 border-b border-line text-muted">
        <h2 className="label-caps">{title}</h2>
        {aside && <span className="label-caps">{aside}</span>}
      </div>
      <div className="pt-3">{children}</div>
    </section>
  );
}
