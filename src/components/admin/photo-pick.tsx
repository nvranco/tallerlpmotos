"use client";

import { Camera, Images } from "lucide-react";
import { type ChangeEvent, useEffect, useId, useState } from "react";
import { buttonClass } from "@/components/ui/button";
import { cn } from "@/lib/cn";
import { compressImage } from "@/lib/compress-image";

const button = (variant: "primary" | "light") =>
  cn(buttonClass({ variant }), "min-h-13 cursor-pointer has-focus-visible:outline-2");

/** La foto obligatoria del alta. Se guarda aparte: sobrevive si el formulario vuelve con error. */
export function PhotoPick({
  photo,
  onPick,
  error,
}: {
  photo: File | null;
  onPick: (photo: File) => void;
  error?: string;
}) {
  const [preview, setPreview] = useState<string | null>(null);
  const errorId = useId();

  useEffect(() => {
    if (!photo) return;
    const url = URL.createObjectURL(photo);
    setPreview(url);
    return () => URL.revokeObjectURL(url);
  }, [photo]);

  async function onChange(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    if (file) onPick(await compressImage(file));
  }

  return (
    <fieldset className="flex flex-col gap-1.5">
      <legend className={cn("label-caps mb-1.5", error ? "text-accent-text" : "text-muted")}>
        Foto de ingreso
      </legend>
      {error && (
        <span id={errorId} role="alert" className="text-sm text-accent-text">
          {error}
        </span>
      )}
      {preview && (
        <img
          src={preview}
          alt="Foto elegida"
          className="aspect-4/3 w-full rounded-md object-cover"
        />
      )}
      <div className={cn("grid grid-cols-2 gap-2 rounded-md", error && "ring-1 ring-accent-text")}>
        <label className={button("primary")}>
          <Camera aria-hidden />
          Cámara
          <input
            type="file"
            accept="image/*"
            capture="environment"
            onChange={onChange}
            className="sr-only"
          />
        </label>
        <label className={button("light")}>
          <Images aria-hidden />
          Galería
          <input
            type="file"
            name="photo"
            accept="image/*"
            // Con una foto ya elegida (por cualquiera de los dos) no falta nada.
            required={!photo}
            aria-invalid={error ? true : undefined}
            aria-describedby={error ? errorId : undefined}
            onChange={onChange}
            className="sr-only"
          />
        </label>
      </div>
      <span className="text-sm text-faint">
        Queda como foto principal de la moto y en su historial.
      </span>
    </fieldset>
  );
}
