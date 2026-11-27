import { ChevronLeft } from "lucide-react";
import Link from "next/link";
import { Logo } from "@/components/brand/logo";
import { SHOP } from "@/lib/shop";

export function PublicHeader({
  back = { href: "/", label: "Inicio" },
}: {
  back?: { href: string; label: string };
}) {
  return (
    <header className="sticky top-0 z-30 border-b border-line bg-black/85 pt-safe backdrop-blur-lg">
      <div className="mx-auto flex h-14 max-w-2xl items-center justify-between px-2">
        <Link
          href={back.href}
          className="inline-flex min-h-11 items-center pr-3 text-muted hover:text-fg"
        >
          <ChevronLeft className="size-6" aria-hidden />
          {back.label}
        </Link>
        <Link href="/" className="flex min-h-11 items-center pr-2">
          <Logo className="w-14" />
          <span className="sr-only">{SHOP.name}: inicio</span>
        </Link>
      </div>
    </header>
  );
}
