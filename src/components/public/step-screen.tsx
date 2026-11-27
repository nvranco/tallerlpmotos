import type { ReactNode } from "react";
import { Steps } from "./steps";

/** Pantalla de un solo campo: indicador de paso (si lo hay), título, bajada y formulario. */
export function StepScreen({
  current,
  title,
  subtitle,
  children,
}: {
  current?: 1 | 2;
  title: string;
  subtitle: string;
  children: ReactNode;
}) {
  return (
    <main className="flex flex-1 flex-col items-center justify-center gap-6 px-4 py-10 text-center">
      {current && <Steps current={current} />}
      <div className="flex max-w-sm flex-col gap-1.5">
        <h1 className="title-caps text-xl">{title}</h1>
        {/* En celular reserva dos renglones: los dos pasos quedan a la misma altura. */}
        <p className="text-sm text-balance text-muted max-[420px]:min-h-10">{subtitle}</p>
      </div>
      {children}
    </main>
  );
}
