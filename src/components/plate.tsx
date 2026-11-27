import { cn } from "@/lib/cn";
import { formatPlate } from "@/lib/plate";

/** Chapa de moto: banda azul, como el campo de búsqueda, y la patente en dos renglones. */
export function PlateBadge({ plate, className }: { plate: string; className?: string }) {
  const text = formatPlate(plate);
  const [top, ...rest] = text.split(" ");
  return (
    <span
      role="img"
      aria-label={`Patente ${text}`}
      className={cn(
        "inline-flex min-w-20 flex-col items-center rounded-md border-t-8 border-t-[#0a3a82] bg-white py-1 pr-2.5 pl-[calc(0.625rem+0.12em)] text-lg leading-6 tracking-[0.12em] text-black",
        className,
      )}
    >
      <span>{top}</span>
      {rest.length > 0 && <span>{rest.join(" ")}</span>}
    </span>
  );
}
