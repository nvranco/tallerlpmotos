"use client";

import { Wrench } from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import { formatPlate } from "@/lib/plate";
import { matches } from "@/lib/search";
import { MotoThumb } from "./moto-thumb";
import { SearchField } from "./search";

export interface MotoCard {
  id: number;
  plate: string;
  name: string;
  client: string;
  brand: string;
  photoId: number | null;
  jobTitle: string | null;
  jobDate: string | null;
  jobCount: number;
  inShop: boolean;
}

/** Fichas estilo concesionaria: banda clara, foto en estudio y barra negra con la patente en rojo. */
function Card({ moto }: { moto: MotoCard }) {
  return (
    <Link
      href={`/admin/motos/${moto.id}`}
      className="group flex h-full flex-col overflow-hidden rounded-sm border border-white/25 bg-black transition-[border-color,transform] hover:border-white active:scale-[0.98]"
    >
      <span className="flex items-start justify-between gap-2 bg-strip px-2.5 py-2 text-black">
        <span className="min-w-0">
          <span className="label-caps block truncate">{moto.jobTitle ?? "Sin trabajos"}</span>
          <span className="block truncate text-xs text-black/60">{moto.client}</span>
        </span>
        {moto.jobCount > 0 && (
          <span className="flex shrink-0 items-center gap-0.5 text-xs text-black/60">
            <Wrench className="size-3.5" aria-hidden />
            {moto.jobCount}
            <span className="sr-only"> trabajos</span>
          </span>
        )}
      </span>
      <span className="relative block">
        <MotoThumb photoId={moto.photoId} brand={moto.brand} className="aspect-4/3 w-full" />
        {moto.inShop && (
          <span className="label-caps absolute top-2 left-2 rounded-sm bg-black/85 px-2 py-1 text-warn">
            En el taller
          </span>
        )}
        {moto.jobDate && (
          <span className="absolute right-2 bottom-2 rounded-sm bg-black/70 px-1.5 py-0.5 text-xs">
            {moto.jobDate}
          </span>
        )}
      </span>
      <span className="mt-auto flex flex-col sm:flex-row sm:items-stretch sm:justify-between">
        <span className="label-caps min-w-0 truncate px-2.5 py-2.5">{moto.name}</span>
        <span className="label-caps shrink-0 bg-accent px-2.5 py-2.5 text-center group-hover:bg-accent-hover">
          {formatPlate(moto.plate)}
        </span>
      </span>
    </Link>
  );
}

export function MotoGrid({ motos }: { motos: MotoCard[] }) {
  const [query, setQuery] = useState("");
  const visible = motos.filter((m) => matches(query, [m.name, m.plate, m.client, m.jobTitle]));
  return (
    <div className="flex flex-col gap-4">
      <SearchField value={query} onChange={setQuery} placeholder="Patente, modelo o cliente" />
      {visible.length > 0 ? (
        <ul className="grid grid-cols-2 gap-2.5 md:grid-cols-3 md:gap-5">
          {visible.map((moto) => (
            <li key={moto.id}>
              <Card moto={moto} />
            </li>
          ))}
        </ul>
      ) : (
        <p className="rounded-md border border-line p-6 text-center text-muted">
          {query ? "Sin resultados." : "Todavía no hay motos. Cargá la primera con el botón +."}
        </p>
      )}
    </div>
  );
}
