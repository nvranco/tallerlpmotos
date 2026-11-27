"use client";

import Link from "next/link";
import { useState } from "react";
import type { JobStatus } from "@/db/schema";
import { cn } from "@/lib/cn";
import { STATUS_LABEL } from "@/lib/labels";
import { formatPlate } from "@/lib/plate";
import { matches } from "@/lib/search";
import { ListToolbar } from "./list-toolbar";
import { MotoThumb } from "./moto-thumb";
import { Section } from "./page-header";

export interface JobRow {
  id: number;
  title: string;
  status: JobStatus;
  date: string;
  bike: string;
  plate: string;
  client: string;
  brand: string;
  photoId: number | null;
}

function Row({ job }: { job: JobRow }) {
  const open = job.status === "en_taller";
  return (
    <li className="border-b border-line">
      <Link href={`/admin/trabajos/${job.id}`} className="flex items-center gap-3 py-5">
        <MotoThumb photoId={job.photoId} brand={job.brand} className="h-15 w-20 rounded-sm" />
        <span className="min-w-0">
          <span className="block truncate">{job.title}</span>
          <span className="block truncate text-sm text-muted">{job.bike}</span>
          <span className="block truncate text-sm text-muted">
            {formatPlate(job.plate)} · {job.client}
          </span>
          <span className={cn("block text-sm", open ? "text-warn" : "text-muted")}>
            {open ? `Ingresó el ${job.date}` : `${STATUS_LABEL[job.status]} · ${job.date}`}
          </span>
        </span>
      </Link>
    </li>
  );
}

function List({ title, rows, empty }: { title: string; rows: JobRow[]; empty: string }) {
  return (
    <Section title={title} aside={rows.length}>
      {rows.length > 0 ? (
        <ul className="-mt-3 [&>li:last-child]:border-b-0">
          {rows.map((job) => (
            <Row key={job.id} job={job} />
          ))}
        </ul>
      ) : (
        <p className="py-2 text-sm text-muted">{empty}</p>
      )}
    </Section>
  );
}

export function JobsView({ jobs }: { jobs: JobRow[] }) {
  const [query, setQuery] = useState("");
  const visible = jobs.filter((j) => matches(query, [j.title, j.bike, j.plate, j.client]));

  return (
    <div className="flex flex-col gap-6">
      <ListToolbar value={query} onChange={setQuery} placeholder="Trabajo, patente o cliente" />
      <div className="grid grid-cols-1 items-start gap-8 md:grid-cols-2">
        <List
          title="En el taller"
          rows={visible.filter((j) => j.status === "en_taller")}
          empty={query ? "Sin resultados." : "No hay motos en el taller."}
        />
        <List
          title="Historial"
          rows={visible.filter((j) => j.status !== "en_taller")}
          empty={query ? "Sin resultados." : "Todavía no hay trabajos terminados."}
        />
      </div>
    </div>
  );
}
