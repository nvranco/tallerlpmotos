"use client";

import { ClipboardList, Globe, LogOut, Menu } from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import { signOut } from "@/app/admin/_actions/session";
import { Sheet } from "@/components/ui/sheet";

const links = [
  { href: "/admin/plantillas", label: "Plantillas de service", icon: ClipboardList },
  { href: "/", label: "Ver la web", icon: Globe },
];

const row = "flex min-h-13 w-full items-center gap-4 rounded-md px-3 hover:bg-white/10";

export function AdminMenu({ demo = false }: { demo?: boolean }) {
  const [open, setOpen] = useState(false);
  return (
    <Sheet
      open={open}
      onOpenChange={setOpen}
      title="Más"
      trigger={
        <button
          type="button"
          aria-label="Más opciones"
          className="grid size-11 place-items-center rounded-full hover:bg-white/10"
        >
          <Menu className="size-6" aria-hidden />
        </button>
      }
    >
      <ul className="flex flex-col">
        {links.map(({ href, label, icon: Icon }) => (
          <li key={href}>
            <Link href={href} onClick={() => setOpen(false)} className={row}>
              <Icon className="size-5 text-muted" aria-hidden />
              {label}
            </Link>
          </li>
        ))}
        <li className="mt-2 border-t border-line pt-2">
          <form action={signOut}>
            <button type="submit" className={`${row} text-accent-text`}>
              <LogOut className="size-5" aria-hidden />
              {demo ? "Salir de la demo" : "Cerrar sesión"}
            </button>
          </form>
        </li>
      </ul>
    </Sheet>
  );
}
