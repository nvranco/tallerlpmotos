import type { Metadata } from "next";
import { revalidatePath } from "next/cache";
import { notFound } from "next/navigation";
import { PublicHeader } from "@/components/public/header";
import { stepFormClass } from "@/components/public/step-field";
import { SubmitButton } from "@/components/ui/submit";
import { findByUnsubscribeToken, setOptOut } from "@/lib/subscription";

export const metadata: Metadata = {
  title: "Avisos por mail",
  robots: { index: false, follow: false },
};

/**
 * La baja se confirma con un botón: así los antivirus que abren los links de los mails
 * no desuscriben a nadie. La baja en un clic de Gmail usa /api/baja/[token].
 */
export default async function Unsubscribe({ params }: { params: Promise<{ token: string }> }) {
  const { token } = await params;
  const client = await findByUnsubscribeToken(token);
  if (!client) notFound();

  async function toggle(optOut: boolean) {
    "use server";
    await setOptOut(token, optOut);
    revalidatePath(`/baja/${token}`);
  }

  return (
    <>
      <PublicHeader />
      <main className="mx-auto flex w-full max-w-sm flex-col items-center gap-6 px-4 py-16 text-center">
        <div className="flex flex-col gap-1.5">
          <h1 className="title-caps text-xl">
            {client.emailOptOut
              ? "Listo, no vas a recibir más avisos"
              : "¿Dejar de recibir avisos?"}
          </h1>
          <p className="text-sm text-balance text-muted">
            {client.emailOptOut
              ? "Si cambiás de idea podés volver a activarlos."
              : "Ya no te vamos a mandar recordatorios de service ni novedades."}
          </p>
        </div>
        <form action={toggle.bind(null, !client.emailOptOut)} className={stepFormClass}>
          <SubmitButton size="lg">
            {client.emailOptOut ? "Volver a recibirlos" : "Darme de baja"}
          </SubmitButton>
        </form>
      </main>
    </>
  );
}
