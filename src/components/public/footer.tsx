import { LockKeyhole, ShieldCheck } from "lucide-react";
import Link from "next/link";
import { Logo } from "@/components/brand/logo";
import { InstagramIcon } from "@/components/icons";
import { SHOP } from "@/lib/shop";

const link =
  "inline-flex min-h-8 items-center gap-2 hover:text-fg [&_svg]:size-4 [&>span]:underline [&>span]:decoration-white/35 [&>span]:underline-offset-4";

export function Footer() {
  return (
    <footer className="mt-auto bg-[#1c1c1e] pb-safe text-sm text-muted">
      <div className="flex items-center justify-center gap-12 px-4 py-3">
        <Link href="/" className="flex flex-col items-center gap-1 text-fg">
          <Logo className="w-14" />
          <span className="title-caps leading-none">{SHOP.name}</span>
        </Link>
        <nav className="flex flex-col items-start">
          <a href={SHOP.instagram} target="_blank" rel="noreferrer" className={link}>
            <InstagramIcon />
            <span>Instagram</span>
          </a>
          <Link href="/privacidad" className={link}>
            <ShieldCheck aria-hidden />
            <span>Privacidad</span>
          </Link>
          {/* Sin sesión, el panel redirige a la pantalla de contraseña. */}
          <Link href="/admin" prefetch={false} className={link}>
            <LockKeyhole aria-hidden />
            <span>Administración</span>
          </Link>
        </nav>
      </div>
    </footer>
  );
}
