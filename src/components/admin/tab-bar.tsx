"use client";

import { UsersRound, Wrench } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { MotorcycleIcon } from "@/components/icons";
import { cn } from "@/lib/cn";

const tabs = [
  { href: "/admin", label: "Clientes", icon: UsersRound, match: "/admin/clientes" },
  { href: "/admin/motos", label: "Motos", icon: MotorcycleIcon, match: "/admin/motos" },
  { href: "/admin/trabajos", label: "Trabajos", icon: Wrench, match: "/admin/trabajos" },
] as const;

/**
 * Abajo en el celular, al alcance del pulgar. En pantallas grandes va en la barra superior,
 * a la derecha del logo.
 */
export function TabBar() {
  const pathname = usePathname();

  return (
    <nav
      aria-label="Secciones"
      className="fixed inset-x-0 bottom-0 z-40 border-t border-line bg-surface/90 pb-safe backdrop-blur-xl md:top-[env(safe-area-inset-top)] md:right-[max(1rem,calc(50%_-_31rem))] md:bottom-auto md:left-auto md:border-0 md:bg-transparent md:pb-0 md:backdrop-blur-none"
    >
      <ul className="mx-auto flex max-w-md md:max-w-none">
        {tabs.map(({ href, label, icon: Icon, match }) => {
          const active = pathname === href || pathname.startsWith(match);
          return (
            <li key={href} className="flex-1 md:flex-none">
              <Link
                href={href}
                aria-current={active ? "page" : undefined}
                className={cn(
                  "flex min-h-19 flex-col items-center justify-center gap-1.5 border-b-2 border-transparent md:min-h-16 md:flex-row md:gap-2 md:px-3 lg:px-4",
                  active ? "text-accent-text md:border-accent" : "text-faint hover:text-fg",
                )}
              >
                {/* En pantallas medianas quedan solo los nombres, para no pisar el logo. */}
                <Icon className="size-6 md:size-5 md:max-lg:hidden" aria-hidden />
                <span className="label-caps">{label}</span>
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
