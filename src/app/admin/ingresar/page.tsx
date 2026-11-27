import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { AccessForm } from "@/components/admin/access-form";
import { Logo } from "@/components/brand/logo";
import { isAdmin } from "@/lib/auth";

export const metadata: Metadata = { title: "Ingresar" };

export default async function SignIn({
  searchParams,
}: {
  searchParams: Promise<{ error?: string }>;
}) {
  if (await isAdmin()) redirect("/admin");
  const { error } = await searchParams;
  return (
    <main className="mx-auto flex min-h-dvh w-full max-w-sm flex-col items-center justify-center gap-6 px-4 py-10 text-center">
      <Logo className="w-56" />
      <div className="flex flex-col gap-1.5">
        <h1 className="title-caps text-xl">Acceso del equipo</h1>
        <p className="text-sm text-muted">Pegá el link que usa el taller para entrar.</p>
      </div>
      {error && (
        <p role="alert" className="text-sm text-accent-text">
          Ese link no es válido o hubo demasiados intentos.
        </p>
      )}
      <AccessForm />
      <Link href="/" className="inline-flex min-h-11 items-center text-sm text-muted">
        Volver a la web
      </Link>
    </main>
  );
}
