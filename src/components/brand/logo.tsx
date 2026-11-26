import { cn } from "@/lib/cn";
import { LOGO_PATH, LOGO_VIEWBOX } from "./logo-path";

/** La moto de LP en vector: hereda el color del texto (blanco sobre negro). */
export function Logo({ className, title }: { className?: string; title?: string }) {
  return (
    <svg
      viewBox={LOGO_VIEWBOX}
      className={cn("h-auto fill-current", className)}
      role={title ? "img" : undefined}
      aria-hidden={title ? undefined : true}
    >
      {title && <title>{title}</title>}
      <path fillRule="evenodd" d={LOGO_PATH} />
    </svg>
  );
}
