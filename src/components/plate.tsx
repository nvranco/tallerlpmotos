import { cn } from "@/lib/cn";
import { formatPlate } from "@/lib/plate";

/** Patente Mercosur estilizada. */
export function PlateBadge({ plate, className }: { plate: string; className?: string }) {
  return (
    <span
      className={cn(
        "inline-flex flex-col overflow-hidden rounded-sm border border-black/60 bg-white text-center text-black",
        className,
      )}
    >
      <span className="bg-[#0a3a82] px-3 py-px text-[0.5rem] leading-3 tracking-[0.2em] text-white">
        ARGENTINA
      </span>
      <span className="px-3 py-0.5 text-lg leading-6 tracking-[0.08em]">{formatPlate(plate)}</span>
    </span>
  );
}
