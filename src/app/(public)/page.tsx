import { Clock, MapPin } from "lucide-react";
import Link from "next/link";
import { BrandIcon } from "@/components/brand/brand-icon";
import { Logo } from "@/components/brand/logo";
import { MotorcycleIcon } from "@/components/icons";
import { Footer } from "@/components/public/footer";
import { ShopMap } from "@/components/public/shop-map";
import { buttonClass } from "@/components/ui/button";
import { WhatsAppButton } from "@/components/whatsapp-button";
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
        {/* Celular: una columna centrada. Escritorio: moto a la izquierda y el bloque centrado. */}
        <section className="grid grid-cols-1 items-center gap-8 pt-10 pb-4 lg:grid-cols-[auto_auto] lg:justify-between lg:gap-16 lg:pt-14">
          <Logo className="w-72 max-w-[82vw] justify-self-center md:w-[26rem] lg:w-[30rem]" />

          <div className="flex w-full max-w-md flex-col items-center gap-8 justify-self-center lg:w-96 lg:gap-6">
            {/* La bajada mide lo mismo que el título: su tamaño es proporcional (em). */}
            <div className="flex w-fit flex-col text-3xl md:text-[3.5rem] lg:text-[4rem]">
              <h1 className="title-caps -mr-[0.02em] leading-none whitespace-nowrap">
                {SHOP.name}
              </h1>
              <p className="mt-[0.5em] -mr-[0.18em] text-[0.322em] leading-tight tracking-[0.18em] whitespace-nowrap text-muted uppercase">
                Servicio y reparación
              </p>
            </div>

            <div className="flex w-full flex-col gap-3">
              {/* Dirección y horario en una sola línea. */}
              <div className="flex items-center justify-center gap-x-4 text-sm whitespace-nowrap sm:gap-x-6">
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
              <div className="grid gap-3 md:grid-cols-2">
                <Link href="/historial" className={buttonClass({ size: "lg" })}>
                  <MotorcycleIcon />
                  <span className="cap-center">Mi moto</span>
                </Link>
                <WhatsAppButton href={whatsapp} />
              </div>
            </div>
          </div>
        </section>

        <section aria-label="Marcas de motos" className="pt-4 pb-8">
          <ul className="grid grid-cols-4 justify-items-center gap-y-4 opacity-70 sm:grid-cols-6 lg:flex lg:justify-between">
            {STRIP.map((brand) => (
              <li key={brand}>
                <BrandIcon brand={brand} className="h-12 w-18" />
              </li>
            ))}
          </ul>
        </section>

        <section
          aria-label="Ubicación"
          className="mb-10 overflow-hidden rounded-md border border-line"
        >
          <ShopMap
            apiKey={process.env.GOOGLE_MAPS_API_KEY}
            mapId={process.env.GOOGLE_MAPS_MAP_ID}
          />
        </section>
      </main>
      <Footer />
    </>
  );
}
