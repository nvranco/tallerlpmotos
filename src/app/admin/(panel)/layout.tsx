import Link from "next/link";
import type { ReactNode } from "react";
import { AdminMenu } from "@/components/admin/menu";
import { TabBar } from "@/components/admin/tab-bar";
import { Logo } from "@/components/brand/logo";
import { isAdmin, requireViewer } from "@/lib/auth";

export default async function PanelLayout({ children }: { children: ReactNode }) {
  await requireViewer();
  // Con la contraseña manda el equipo, aunque en el mismo navegador haya quedado la demo.
  const demo = !(await isAdmin());
  return (
    <>
      <header className="sticky top-0 z-30 border-b border-line bg-black/85 pt-safe backdrop-blur-lg">
        <div className="relative mx-auto flex h-16 max-w-5xl items-center px-2">
          <AdminMenu demo={demo} />
          <Link
            href="/admin"
            className="absolute left-1/2 flex min-h-11 -translate-x-1/2 items-center"
          >
            <Logo className="w-16" />
            <span className="sr-only">Taller LP: inicio</span>
          </Link>
        </div>
      </header>
      <TabBar />
      <main className="mx-auto w-full max-w-5xl px-4 pt-5 pb-[calc(7rem+env(safe-area-inset-bottom))] md:pb-16">
        {demo && (
          <p className="label-caps mb-4 text-muted">Demo · solo lectura: nada de esto se guarda</p>
        )}
        {children}
      </main>
    </>
  );
}
