import Link from "next/link";
import { BrandIcon } from "@/components/brand/brand-icon";
import { WhatsAppIcon } from "@/components/icons";
import { PlateBadge } from "@/components/plate";
import { buttonClass } from "@/components/ui/button";
import type { Motorcycle } from "@/db/schema";
import { brandName } from "@/lib/brands";
import { daysBetween, formatDate, todayIso } from "@/lib/dates";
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
      <div className="flex w-full max-w-xs flex-col gap-3">
        <Link href="/historial" className={buttonClass({ size: "lg" })}>
          Probar otra patente
        </Link>
        <a
          href={help ?? "#"}
          target="_blank"
          rel="noreferrer"
          className={buttonClass({ variant: "outline", size: "lg" })}
        >
          <WhatsAppIcon />
          WhatsApp
        </a>
      </div>
    </section>
  );
}

export function MotoHeader({ moto }: { moto: Motorcycle }) {
  return (
    <header className="flex items-center justify-between gap-4">
      <div className="min-w-0">
        <BrandIcon brand={moto.brand} className="mb-2 h-12 w-18 object-left" />
        <h1 className="title-caps text-2xl">{moto.model}</h1>
        <p className="text-muted">
          {[brandName(moto.brand), moto.year, moto.color].filter(Boolean).join(" · ")}
        </p>
      </div>
      <PlateBadge plate={moto.plate} className="shrink-0" />
    </header>
  );
}

export function NextService({ moto }: { moto: Motorcycle }) {
  if (!moto.nextServiceDate) return null;
  const days = daysBetween(todayIso(), moto.nextServiceDate);
  const when =
    days > 1 ? `Faltan ${days} días` : days === 1 ? "Es mañana" : days === 0 ? "Es hoy" : "Vencido";
  const turn = whatsappUrl(
    SHOP.whatsapp,
    `Hola Luciano! Quiero un turno para el service de la patente ${formatPlate(moto.plate)}.`,
  );
  return (
    <section className="overflow-hidden rounded-md bg-surface">
      <h2 className="label-caps bg-strip px-4 py-2.5 text-black">Próximo service</h2>
      <div className="flex items-stretch justify-between">
        <p className="px-4 py-3">
          <span className="block text-xl">{formatDate(moto.nextServiceDate)}</span>
          <span className={days <= 14 ? "text-sm text-warn" : "text-sm text-muted"}>{when}</span>
        </p>
        <a
          href={turn ?? "#"}
          target="_blank"
          rel="noreferrer"
          className="label-caps flex items-center gap-2 bg-accent px-5 hover:bg-accent-hover"
        >
          <WhatsAppIcon className="size-5" />
          Pedir turno
        </a>
      </div>
    </section>
  );
}
