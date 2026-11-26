import Link from "next/link";
import { Logo } from "@/components/brand/logo";
import { buttonClass } from "@/components/ui/button";

export default function NotFound() {
  return (
    <main className="grid min-h-dvh place-items-center px-4 text-center">
      <div className="flex flex-col items-center gap-5">
        <Logo className="w-56" />
        <h1 className="title-caps text-xl">Esta página no existe</h1>
        <Link href="/" className={buttonClass()}>
          Ir al inicio
        </Link>
      </div>
    </main>
  );
}
