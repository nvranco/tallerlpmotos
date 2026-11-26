"use client";

import { Logo } from "@/components/brand/logo";
import { Button } from "@/components/ui/button";

export default function ErrorPage({ reset }: { error: Error; reset: () => void }) {
  return (
    <main className="grid min-h-dvh place-items-center px-4 text-center">
      <div className="flex flex-col items-center gap-5">
        <Logo className="w-56" />
        <h1 className="title-caps text-xl">Algo salió mal</h1>
        <p className="text-muted">Probá de nuevo en unos segundos.</p>
        <Button onClick={reset}>Reintentar</Button>
      </div>
    </main>
  );
}
