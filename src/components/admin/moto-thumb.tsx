import { BrandIcon } from "@/components/brand/brand-icon";
import { cn } from "@/lib/cn";
import { photoUrl } from "@/lib/photos";

/** Foto de la moto; si todavía no tiene, el logo de la marca sobre el "estudio". */
export function MotoThumb({
  photoId,
  brand,
  className,
  iconClassName,
}: {
  photoId: number | null;
  brand: string;
  className?: string;
  iconClassName?: string;
}) {
  return (
    <span className={cn("studio relative block shrink-0 overflow-hidden", className)}>
      {photoId ? (
        <img
          src={photoUrl(photoId, "thumb")}
          alt=""
          loading="lazy"
          className="size-full object-cover"
        />
      ) : (
        <span className="grid size-full place-items-center">
          <BrandIcon
            brand={brand}
            decorative
            className={cn("h-2/3 w-3/4 opacity-80 brightness-0", iconClassName)}
          />
        </span>
      )}
    </span>
  );
}
