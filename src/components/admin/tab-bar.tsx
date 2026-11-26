"use client";

import { Bike, Plus, UsersRound, Wrench } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { Sheet } from "@/components/ui/sheet";
import { cn } from "@/lib/cn";

const tabs = [
  { href: "/admin", label: "Clientes", icon: UsersRound, match: ["/admin/clientes"] },
  { href: "/admin/motos", label: "Motos", icon: Bike, match: ["/admin/motos", "/admin/trabajos"] },
] as const;

const actions = [
  {
    href: "/admin/trabajos/nuevo",
    label: "Nuevo trabajo",
    hint: "Para una moto ya cargada",
    icon: Wrench,
  },
  { href: "/admin/motos/nueva", label: "Nueva moto", hint: "Con su cliente", icon: Bike },
];

/** Abajo en el celular (al alcance del pulgar), arriba en pantallas grandes. */
export function TabBar() {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);

  const tab = ({ href, label, icon: Icon, match }: (typeof tabs)[number]) => {
    const active = pathname === href || match.some((m) => pathname.startsWith(m));
    return (
      <Link
        href={href}
        aria-current={active ? "page" : undefined}
        className={cn(
          "flex min-h-14 flex-1 flex-col items-center justify-center gap-1 md:min-h-11 md:flex-none md:flex-row md:gap-2 md:rounded-full md:px-6",
          active ? "text-accent-text md:bg-white/10" : "text-faint hover:text-fg",
        )}
      >
        <Icon className="size-6 md:size-5" aria-hidden />
        <span className="label-caps">{label}</span>
      </Link>
    );
  };

  return (
    <nav
      aria-label="Secciones"
      className="fixed inset-x-0 bottom-0 z-40 border-t border-line bg-surface/90 pb-safe backdrop-blur-xl md:top-2.5 md:right-auto md:bottom-auto md:left-1/2 md:w-max md:-translate-x-1/2 md:rounded-full md:border md:pb-0"
    >
      <div className="mx-auto flex max-w-md items-center md:max-w-none md:gap-1 md:p-1">
        {tab(tabs[0])}
        <Sheet
          open={open}
          onOpenChange={setOpen}
          title="Agregar"
          trigger={
            <button
              type="button"
              aria-label="Agregar"
              className="mx-3 -mt-7 grid size-16 shrink-0 place-items-center rounded-full bg-accent shadow-[0_6px_24px_rgb(0_0_0/0.6)] ring-4 ring-bg transition-transform active:scale-95 md:mx-1 md:mt-0 md:size-11 md:ring-0"
            >
              <Plus className="size-9 md:size-6" aria-hidden />
            </button>
          }
        >
          <ul className="flex flex-col gap-2">
            {actions.map(({ href, label, hint, icon: Icon }) => (
              <li key={href}>
                <Link
                  href={href}
                  onClick={() => setOpen(false)}
                  className="flex min-h-16 items-center gap-4 rounded-md bg-surface-2 px-4 hover:bg-white/15"
                >
                  <Icon className="size-6 text-accent-text" aria-hidden />
                  <span>
                    <span className="title-caps block">{label}</span>
                    <span className="block text-sm text-muted">{hint}</span>
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        </Sheet>
        {tab(tabs[1])}
      </div>
    </nav>
  );
}
