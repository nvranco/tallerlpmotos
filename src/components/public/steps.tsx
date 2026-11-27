import { cn } from "@/lib/cn";

/** Indicador de avance: un paralelogramo por paso, rojo hasta donde se llegó. */
export function Steps({ current }: { current: 1 | 2 }) {
  return (
    <span role="img" aria-label={`Paso ${current} de 2`} className="flex justify-center gap-2">
      {[1, 2].map((step) => (
        <span
          key={step}
          className={cn(
            "block h-2 w-10 -skew-x-[28deg] rounded-[1px]",
            step <= current ? "bg-accent" : "bg-white/18",
          )}
        />
      ))}
    </span>
  );
}
