"use client";

import { ChevronRight } from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import { formatPlate } from "@/lib/plate";
import { matches } from "@/lib/search";
import { ListToolbar } from "./list-toolbar";
import { MotoThumb } from "./moto-thumb";

export interface PickerBike {
  id: number;
  plate: string;
  name: string;
  client: string;
  brand: string;
  photoId: number | null;
}

export function BikePicker({ bikes }: { bikes: PickerBike[] }) {
  const [query, setQuery] = useState("");
  const visible = bikes.filter((b) => matches(query, [b.plate, b.name, b.client]));
  return (
    <div className="flex flex-col gap-3">
      <ListToolbar
        value={query}
        onChange={setQuery}
        placeholder="Patente, modelo o cliente"
        action={{ href: "/admin/motos/nueva?trabajo=1", label: "Crear moto nueva" }}
      />
      <ul className="divide-y divide-line">
        {visible.map((bike) => (
          <li key={bike.id}>
            <Link
              href={`/admin/trabajos/nuevo?moto=${bike.id}`}
              className="flex items-center gap-3 py-3"
            >
              <MotoThumb
                photoId={bike.photoId}
                brand={bike.brand}
                className="h-15 w-20 rounded-sm"
              />
              <span className="min-w-0 flex-1">
                <span className="block truncate">{bike.name}</span>
                <span className="block truncate text-sm text-muted">
                  {formatPlate(bike.plate)} · {bike.client}
                </span>
              </span>
              <ChevronRight className="size-5 text-faint" aria-hidden />
            </Link>
          </li>
        ))}
      </ul>
      {visible.length === 0 && <p className="text-center text-sm text-muted">Sin resultados.</p>}
    </div>
  );
}
