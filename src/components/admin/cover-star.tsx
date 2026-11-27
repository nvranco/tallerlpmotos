import { Star } from "lucide-react";

/** Círculo chico sobre la foto; el botón que lo contiene mantiene los 44px para el dedo. */
export const photoChip = "grid size-7 place-items-center rounded-full bg-black/65";

/** Estrella sobre una foto: marca cuál representa a la moto. */
export function CoverStar({ action, pressed }: { action: () => Promise<void>; pressed: boolean }) {
  return (
    <form action={action} className="absolute top-0 left-0">
      <button
        type="submit"
        aria-pressed={pressed}
        aria-label="Usar como foto de la moto"
        className="grid size-11 place-items-center aria-pressed:text-[#ffd60a] aria-pressed:[&_svg]:fill-current"
      >
        <span className={photoChip}>
          <Star className="size-4" aria-hidden />
        </span>
      </button>
    </form>
  );
}
