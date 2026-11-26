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
    <main className="mx-auto flex min-h-dvh w-full max-w-sm flex-col justify-center gap-6 px-4 py-10">
      <Logo className="mx-auto w-56" />
      <h1 className="title-caps text-center text-xl">Acceso del equipo</h1>
      {error && (
        <p role="alert" className="rounded-md bg-accent/20 px-3.5 py-3 text-sm">
          Ese link no es válido o hubo demasiados intentos.
        </p>
      )}
      <AccessForm />
      <Link href="/" className="inline-flex min-h-11 items-center justify-center text-muted">
        Volver a la web
      </Link>
    </main>
  );
}
