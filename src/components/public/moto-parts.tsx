import { Search } from "lucide-react";
import Link from "next/link";
import { BrandIcon } from "@/components/brand/brand-icon";
import { PlateBadge } from "@/components/plate";
import { buttonClass } from "@/components/ui/button";
import { WhatsAppButton } from "@/components/whatsapp-button";
import type { Motorcycle } from "@/db/schema";
import { brandName } from "@/lib/brands";
import { formatPlate } from "@/lib/plate";
import { SHOP } from "@/lib/shop";
import { whatsappUrl } from "@/lib/whatsapp";

export function PlateNotFound({ plate }: { plate: string }) {
  const help = whatsappUrl(
    SHOP.whatsapp,
    `Hola! Busqué la patente ${plate} en la web y no aparece.`,
  );
  return (
    <section className="flex flex-col items-center gap-4 py-12 text-center">
      <PlateBadge plate={plate} />
      <h1 className="title-caps text-xl">No encontramos esa patente</h1>
      <p className="max-w-sm text-muted">
        Revisá que esté bien escrita. Si tu moto pasó por el taller, escribinos y la cargamos.
      </p>
      <div className="flex w-full max-w-xs flex-col gap-3 *:text-sm *:whitespace-nowrap">
        <Link href="/historial" className={buttonClass({ size: "lg" })}>
          <Search aria-hidden />
          <span className="cap-center">Probar otra patente</span>
        </Link>
        <WhatsAppButton href={help ?? "#"}>Consultar por WhatsApp</WhatsAppButton>
      </div>
    </section>
  );
}

/** Lo que vino en la URL no tiene forma de patente: no se busca nada. */
export function PlateInvalid() {
  return (
    <section className="flex flex-col items-center gap-4 py-12 text-center">
      <h1 className="title-caps text-xl">Eso no parece una patente</h1>
      <p className="max-w-sm text-muted">
        Las patentes de moto tienen formato A123BCD o 123ABC. Revisá lo que escribiste y probá de
        nuevo.
      </p>
      <div className="flex w-full max-w-xs flex-col gap-3 *:text-sm *:whitespace-nowrap">
        <Link href="/historial" className={buttonClass({ size: "lg" })}>
          <Search aria-hidden />
          <span className="cap-center">Probar otra patente</span>
        </Link>
      </div>
    </section>
  );
}

export function MotoHeader({ moto }: { moto: Motorcycle }) {
  return (
    <header className="flex items-center justify-between gap-4">
      <div className="min-w-0">
        <h1 className="title-caps text-2xl">{moto.model}</h1>
        <p className="text-muted">
          {[brandName(moto.brand), moto.year, moto.color].filter(Boolean).join(" · ")} ·{" "}
          {/* La patente no se parte entre dos renglones. */}
          <span className="whitespace-nowrap">{formatPlate(moto.plate)}</span>
        </p>
      </div>
      <BrandIcon brand={moto.brand} className="h-16 w-24 shrink-0 object-right" />
    </header>
  );
}
