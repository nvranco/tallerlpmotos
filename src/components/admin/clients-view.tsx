"use client";

import Link from "next/link";
import { useState } from "react";
import { WhatsAppIcon } from "@/components/icons";
import { cn } from "@/lib/cn";
import { formatPlate } from "@/lib/plate";
import { matches } from "@/lib/search";
import { MotoThumb } from "./moto-thumb";
import { SearchField } from "./search";

export interface ClientRow {
  key: string;
  href: string;
  name: string;
  phone: string | null;
  bikes: { label: string; plate: string }[];
  brand: string;
  photoId: number | null;
  whatsapp: string | null;
  /** Línea de estado (vencimientos). */
  status?: { text: string; tone: "late" | "soon" | "ok" };
}

const tones = { late: "text-accent-text", soon: "text-warn", ok: "text-muted" };

function Row({ row }: { row: ClientRow }) {
  const [first, ...rest] = row.bikes;
  return (
    <li className="flex items-center gap-2 border-b border-line">
      <Link href={row.href} className="flex min-w-0 flex-1 items-center gap-3 py-3">
        <MotoThumb photoId={row.photoId} brand={row.brand} className="h-15 w-20 rounded-sm" />
        <span className="min-w-0">
          <span className="block truncate">{row.name}</span>
          <span className="block truncate text-sm text-muted">
            {first ? `${formatPlate(first.plate)} · ${first.label}` : "Sin motos"}
            {rest.length > 0 && ` · +${rest.length}`}
          </span>
          {row.status && (
            <span className={cn("block text-sm", tones[row.status.tone])}>{row.status.text}</span>
          )}
        </span>
      </Link>
      {row.whatsapp ? (
        <a
          href={row.whatsapp}
          target="_blank"
          rel="noreferrer"
          aria-label={`WhatsApp a ${row.name}`}
          className="grid size-12 shrink-0 place-items-center rounded-full bg-[#1f8f4e] hover:bg-[#177a41]"
        >
          <WhatsAppIcon className="size-6" />
        </a>
      ) : (
        <span className="w-12 shrink-0 text-center text-xs text-faint">Sin tel.</span>
      )}
    </li>
  );
}

function List({ title, rows, empty }: { title: string; rows: ClientRow[]; empty: string }) {
  return (
    <section className="overflow-hidden rounded-md bg-surface">
      <h2 className="label-caps flex justify-between bg-strip px-4 py-3 text-black">
        <span>{title}</span>
        <span>{rows.length}</span>
      </h2>
      {rows.length > 0 ? (
        <ul className="px-3 [&>li:last-child]:border-b-0">
          {rows.map((row) => (
            <Row key={row.key} row={row} />
          ))}
        </ul>
      ) : (
        <p className="p-5 text-center text-sm text-muted">{empty}</p>
      )}
    </section>
  );
}

export function ClientsView({
  upcoming,
  later,
  clients,
}: {
  upcoming: ClientRow[];
  later: ClientRow[];
  clients: ClientRow[];
}) {
  const [query, setQuery] = useState("");
  const [all, setAll] = useState(false);
  const filter = (rows: ClientRow[]) =>
    rows.filter((r) =>
      matches(query, [r.name, r.phone, ...r.bikes.flatMap((b) => [b.label, b.plate])]),
    );
  const services = filter(all ? [...upcoming, ...later] : upcoming);

  return (
    <div className="flex flex-col gap-4">
      <SearchField value={query} onChange={setQuery} placeholder="Nombre, patente o teléfono" />
      <div className="grid grid-cols-1 items-start gap-4 md:grid-cols-2">
        <div className="flex flex-col gap-2">
          <List
            title="Próximos services"
            rows={services}
            empty="Nada vence en los próximos 30 días."
          />
          {later.length > 0 && (
            <button
              type="button"
              onClick={() => setAll(!all)}
              aria-expanded={all}
              className="min-h-11 text-sm text-muted underline underline-offset-4"
            >
              {all ? "Ver solo los próximos 30 días" : `Ver todos (${later.length} más)`}
            </button>
          )}
        </div>
        <List
          title="Clientes"
          rows={filter(clients)}
          empty={query ? "Sin resultados." : "Cargá la primera moto con el botón +."}
        />
      </div>
    </div>
  );
}
