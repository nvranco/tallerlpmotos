"use client";

import { Camera, Images, LoaderCircle } from "lucide-react";
import { type ChangeEvent, useState } from "react";
import { uploadPhoto } from "@/app/admin/_actions/job-content";
import { buttonClass } from "@/components/ui/button";
import { cn } from "@/lib/cn";
import { compressImage } from "@/lib/compress-image";

export function PhotoUploader({ jobId }: { jobId: number }) {
  const [progress, setProgress] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  async function onChange(event: ChangeEvent<HTMLInputElement>) {
    const input = event.target;
    const files = [...(input.files ?? [])];
    input.value = "";
    setError(null);
    let failed = 0;
    for (const [i, file] of files.entries()) {
      setProgress(`Subiendo ${i + 1} de ${files.length}…`);
      try {
        const data = new FormData();
        data.set("photo", await compressImage(file));
        const result = await uploadPhoto(jobId, data);
        if (result.error) failed++;
      } catch {
        failed++;
      }
    }
    setProgress(null);
    if (failed > 0) setError(`No se pudieron subir ${failed} foto(s). Probá de nuevo.`);
  }

  const button = (primary: boolean) =>
    cn(
      buttonClass({ variant: primary ? "primary" : "secondary" }),
      "min-h-13 cursor-pointer has-focus-visible:outline-2",
      progress && "pointer-events-none opacity-45",
    );

  return (
    <div className="flex flex-col gap-2">
      <div className="grid grid-cols-2 gap-2">
        <label className={button(true)}>
          <Camera aria-hidden />
          Cámara
          <input
            type="file"
            accept="image/*"
            capture="environment"
            onChange={onChange}
            disabled={Boolean(progress)}
            className="sr-only"
          />
        </label>
        <label className={button(false)}>
          <Images aria-hidden />
          Galería
          <input
            type="file"
            accept="image/*"
            multiple
            onChange={onChange}
            disabled={Boolean(progress)}
            className="sr-only"
          />
        </label>
      </div>
      {progress && (
        <p role="status" className="flex items-center gap-2 text-sm text-muted">
          <LoaderCircle className="size-4 animate-spin" aria-hidden />
          {progress}
        </p>
      )}
      {error && (
        <p role="alert" className="text-sm text-accent-text">
          {error}
        </p>
      )}
    </div>
  );
}
