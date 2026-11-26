import { Clock, History, MapPin } from "lucide-react";
import Link from "next/link";
import { BrandIcon } from "@/components/brand/brand-icon";
import { Logo } from "@/components/brand/logo";
import { WhatsAppIcon } from "@/components/icons";
import { Footer } from "@/components/public/footer";
import { buttonClass } from "@/components/ui/button";
import { SHOP } from "@/lib/shop";
import { whatsappUrl } from "@/lib/whatsapp";

const STRIP = [
  "honda",
  "yamaha",
  "motomel",
  "gilera",
  "corven",
  "zanella",
  "bajaj",
  "benelli",
  "suzuki",
  "kawasaki",
  "ktm",
  "bmw",
];

const jsonLd = {
  "@context": "https://schema.org",
  "@type": "AutoRepair",
  name: SHOP.legalName,
  telephone: `+${SHOP.whatsapp}`,
  address: {
    "@type": "PostalAddress",
    streetAddress: SHOP.address.street,
    addressLocality: SHOP.address.locality,
    addressRegion: "Buenos Aires",
    addressCountry: "AR",
  },
  openingHours: "Mo-Fr 10:00-19:00",
  sameAs: [SHOP.instagram],
};

export default function Landing() {
  const whatsapp = whatsappUrl(SHOP.whatsapp, "Hola Luciano! Te escribo desde la web.") ?? "";
  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <main className="mx-auto w-full max-w-5xl px-4 pt-safe">
        <section className="grid grid-cols-1 items-center gap-10 py-10 md:min-h-[80dvh] md:grid-cols-[1.15fr_1fr] md:gap-16 md:py-16">
          <div className="flex flex-col items-center text-center md:items-start md:text-left">
            <Logo className="w-72 max-w-[82vw] md:w-full md:max-w-md" />
            {/* La bajada mide lo mismo que el título: su tamaño es proporcional (em). */}
            <div className="mt-6 flex w-fit flex-col text-3xl md:text-[4rem]">
              <h1 className="title-caps -mr-[0.02em] leading-none whitespace-nowrap">
                {SHOP.name}
              </h1>
              <p className="mt-[0.5em] -mr-[0.18em] text-[0.322em] leading-tight tracking-[0.18em] whitespace-nowrap text-muted uppercase">
                Servicio y reparación
              </p>
            </div>
          </div>

          <div className="flex w-full max-w-md flex-col gap-3 justify-self-center">
            {/* Dirección y horario en una sola línea. */}
            <div className="mb-3 flex items-center justify-center gap-x-4 text-sm whitespace-nowrap sm:gap-x-6">
              <a
                href={SHOP.mapsUrl}
                target="_blank"
                rel="noreferrer"
                className="inline-flex min-h-11 items-center gap-1.5"
              >
                <MapPin className="size-5 shrink-0 text-accent-text" aria-hidden />
                <span className="underline decoration-line underline-offset-4">
                  {SHOP.address.street}
                  <span className="max-sm:hidden">, {SHOP.address.locality}</span>
                </span>
              </a>
              <p className="inline-flex items-center gap-1.5">
                <Clock className="size-5 shrink-0 text-[#ffd60a]" aria-hidden />
                {SHOP.hoursShort}
              </p>
            </div>
            <Link href="/historial" className={buttonClass({ size: "lg" })}>
              <History aria-hidden />
              Historial
            </Link>
            <a
              href={whatsapp}
              target="_blank"
              rel="noreferrer"
              className={buttonClass({ variant: "outline", size: "lg" })}
            >
              <WhatsAppIcon className="text-[#25d366]" />
              WhatsApp
            </a>
          </div>
        </section>

        <section aria-label="Ubicación" className="overflow-hidden rounded-md border border-line">
          <iframe
            title={`Mapa: ${SHOP.address.full}`}
            src={SHOP.mapsEmbedUrl}
            loading="lazy"
            referrerPolicy="no-referrer-when-downgrade"
            className="block h-72 w-full border-0 [filter:invert(0.92)_hue-rotate(180deg)_grayscale(0.7)_contrast(0.95)] md:h-96"
          />
        </section>

        <section aria-label="Marcas de motos" className="py-10">
          <h2 className="label-caps mb-5 text-center text-faint">Marcas</h2>
          <ul className="grid grid-cols-4 justify-items-center gap-y-4 opacity-70 sm:grid-cols-6 lg:grid-cols-12">
            {STRIP.map((brand) => (
              <li key={brand}>
                <BrandIcon brand={brand} className="h-12 w-18" />
              </li>
            ))}
          </ul>
        </section>
      </main>
      <Footer />
    </>
  );
}
