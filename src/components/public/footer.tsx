import { ShieldCheck } from "lucide-react";
import Link from "next/link";
import { Logo } from "@/components/brand/logo";
import { InstagramIcon } from "@/components/icons";
import { SHOP } from "@/lib/shop";

const link = "inline-flex min-h-11 items-center gap-2 hover:text-fg [&_svg]:size-4";

export function Footer() {
  return (
    <footer className="mt-auto bg-[#1c1c1e] pb-safe text-sm text-muted">
      <div className="mx-auto flex w-full max-w-5xl flex-wrap items-center justify-between gap-x-6 gap-y-2 px-4 py-4">
        <Link href="/" className="inline-flex min-h-11 items-center">
          <Logo className="w-16 text-fg" />
          <span className="sr-only">{SHOP.name}: inicio</span>
        </Link>
        <nav className="flex items-center gap-5">
          <Link href="/privacidad" className={link}>
            <ShieldCheck aria-hidden />
            Privacidad
          </Link>
          <a href={SHOP.instagram} target="_blank" rel="noreferrer" className={link}>
            <InstagramIcon />
            Instagram
          </a>
        </nav>
      </div>
    </footer>
  );
}
