import type { Metadata } from "next";
import { Footer } from "@/components/public/footer";
import { PublicHeader } from "@/components/public/header";
import { SHOP } from "@/lib/shop";
import { whatsappUrl } from "@/lib/whatsapp";

export const metadata: Metadata = { title: "Política de privacidad" };

const sections: [title: string, body: string][] = [
  ["Quién guarda tus datos", `${SHOP.legalName}, ${SHOP.address.full}.`],
  [
    "Qué guardamos",
    "Tu nombre, teléfono y mail; la patente y los datos de tu moto; y los trabajos realizados, con sus comentarios y fotos.",
  ],
  [
    "Para qué",
    "Para llevar el historial de tu moto, contactarte por ese trabajo y avisarte por mail cuándo toca el service y las novedades del taller. No vendemos tus datos. Usamos proveedores de alojamiento y de envío de mails que los procesan solo para prestar el servicio y que pueden estar fuera de Argentina.",
  ],
  [
    "Quién ve tu historial",
    "El equipo del taller y vos. En la web se accede con la patente y el mail que registraste. Para recordar ese acceso por 30 días usamos una cookie propia, sin publicidad ni seguimiento. El mapa de la portada usa datos de OpenStreetMap servidos por OpenFreeMap (o por Google Maps), que reciben tu dirección IP para mostrarlo.",
  ],
  ["Avisos por mail", "Podés darte de baja cuando quieras desde el enlace que trae cada mail."],
  [
    "Tus derechos",
    "Podés pedir acceder a tus datos, corregirlos o borrarlos (Ley 25.326 de Protección de Datos Personales). La Agencia de Acceso a la Información Pública, órgano de control de la ley, atiende denuncias y reclamos.",
  ],
];

export default function Privacy() {
  const contact = whatsappUrl(
    SHOP.whatsapp,
    "Hola! Tengo una consulta sobre mis datos personales.",
  );
  return (
    <>
      <PublicHeader />
      <main className="mx-auto w-full max-w-2xl px-4 py-8">
        <h1 className="title-caps text-2xl">Privacidad</h1>
        <p className="mt-1 text-sm text-faint">Última actualización: noviembre de 2026</p>
        {sections.map(([title, body]) => (
          <section key={title} className="mt-8">
            <h2 className="label-caps text-accent-text">{title}</h2>
            <p className="mt-2 text-muted">{body}</p>
          </section>
        ))}
        <p className="mt-8 text-muted">
          Para cualquier pedido,{" "}
          <a href={contact ?? "#"} className="text-fg underline underline-offset-4">
            escribinos por WhatsApp
          </a>
          .
        </p>
      </main>
      <Footer />
    </>
  );
}
