"use client";

import { ChevronLeft, ChevronRight, X } from "lucide-react";
import { Dialog } from "radix-ui";
import { type ReactNode, useState } from "react";
import { cn } from "@/lib/cn";
import { photoUrl } from "@/lib/photos";

export interface GalleryPhoto {
  id: number;
  width: number;
  height: number;
}

const arrow =
  "absolute top-1/2 grid size-12 -translate-y-1/2 place-items-center rounded-full bg-black/60 text-white";

/** Miniaturas con visor a pantalla completa. `actions` agrega controles por foto (admin). */
export function Gallery({
  photos,
  label,
  actions,
  className,
  large = false,
}: {
  photos: GalleryPhoto[];
  label: string;
  actions?: Record<number, ReactNode>;
  className?: string;
  /** Una sola foto a todo el ancho. */
  large?: boolean;
}) {
  const [index, setIndex] = useState<number | null>(null);
  const current = index === null ? undefined : photos[index];
  const move = (step: number) =>
    setIndex((i) => (i === null ? i : (i + step + photos.length) % photos.length));

  if (photos.length === 0) return null;

  return (
    <>
      <ul
        className={cn(
          "grid gap-1.5",
          large ? "grid-cols-1" : "grid-cols-3 sm:grid-cols-4",
          className,
        )}
      >
        {photos.map((photo, i) => (
          <li key={photo.id} className="relative">
            <button
              type="button"
              onClick={() => setIndex(i)}
              className={cn(
                "block w-full overflow-hidden bg-surface-2",
                large ? "aspect-16/10 rounded-md" : "aspect-4/3 rounded-sm",
              )}
              aria-label={
                large
                  ? `Ampliar foto de la moto: ${label}`
                  : `Ampliar foto ${i + 1} de ${photos.length}: ${label}`
              }
            >
              <img
                src={photoUrl(photo.id, large ? "full" : "thumb")}
                alt=""
                loading={large ? "eager" : "lazy"}
                className="size-full object-cover"
              />
            </button>
            {actions?.[photo.id]}
          </li>
        ))}
      </ul>

      <Dialog.Root open={current !== undefined} onOpenChange={(open) => !open && setIndex(null)}>
        <Dialog.Portal>
          <Dialog.Overlay className="fixed inset-0 z-50 animate-fade bg-black/95" />
          <Dialog.Content
            aria-describedby={undefined}
            onKeyDown={(e) => {
              if (e.key === "ArrowLeft") move(-1);
              if (e.key === "ArrowRight") move(1);
            }}
            className="fixed inset-0 z-50 flex animate-fade items-center justify-center p-3"
          >
            <Dialog.Title className="sr-only">{label}</Dialog.Title>
            {current && (
              <img
                src={photoUrl(current.id)}
                alt={`Foto ${(index ?? 0) + 1} de ${photos.length}: ${label}`}
                width={current.width}
                height={current.height}
                className="h-auto max-h-full w-auto max-w-full object-contain"
              />
            )}
            <Dialog.Close
              className="absolute top-[calc(0.75rem+env(safe-area-inset-top))] right-3 grid size-11 place-items-center rounded-full bg-black/60"
              aria-label="Cerrar"
            >
              <X className="size-6" aria-hidden />
            </Dialog.Close>
            {photos.length > 1 && (
              <>
                <button type="button" onClick={() => move(-1)} className={cn(arrow, "left-2")}>
                  <ChevronLeft className="size-6" aria-hidden />
                  <span className="sr-only">Anterior</span>
                </button>
                <button type="button" onClick={() => move(1)} className={cn(arrow, "right-2")}>
                  <ChevronRight className="size-6" aria-hidden />
                  <span className="sr-only">Siguiente</span>
                </button>
              </>
            )}
          </Dialog.Content>
        </Dialog.Portal>
      </Dialog.Root>
    </>
  );
}
