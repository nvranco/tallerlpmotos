import { Gallery } from "@/components/gallery";
import type { Job, JobNote, JobPhoto } from "@/db/schema";
import { formatDateLong, todayIso } from "@/lib/dates";
import { Reveal } from "./reveal";

export type TimelineJob = Job & { notes: JobNote[]; photos: JobPhoto[] };

const km = new Intl.NumberFormat("es-AR");

const dot = "absolute top-1.5 left-0 size-[11px] rounded-full bg-accent ring-4 ring-bg";

/** Trabajos del más nuevo al más viejo y, al final, el ingreso de la moto con su foto. */
export function Timeline({ jobs, intake }: { jobs: TimelineJob[]; intake: JobPhoto[] }) {
  const arrived = intake[0]?.createdAt;
  return (
    <ol className="relative before:absolute before:top-2 before:bottom-0 before:left-[5px] before:w-px before:bg-line">
      {jobs.map((job, index) => (
        <Reveal key={job.id} index={index}>
          <span aria-hidden className={dot} />
          <p className="label-caps text-muted">
            <time dateTime={job.finishedAt ?? job.receivedAt}>
              {formatDateLong(job.finishedAt ?? job.receivedAt)}
            </time>
            {job.km !== null && <span> · {km.format(job.km)} km</span>}
          </p>
          <h2 className="title-caps mt-1 text-xl">{job.title}</h2>
          {job.publicSummary && (
            <p className="mt-2 whitespace-pre-line text-muted">{job.publicSummary}</p>
          )}

          {job.notes.map((note) => (
            <blockquote key={note.id} className="mt-3 border-l-2 border-accent pl-3">
              <p className="whitespace-pre-line">{note.body}</p>
              <footer className="text-xs text-faint">Luciano</footer>
            </blockquote>
          ))}

          <Gallery photos={job.photos} label={job.title} className="mt-4" />

          {job.nextServiceKm !== null && (
            <p className="mt-3 text-sm text-muted">
              Próximo service sugerido a los {km.format(job.nextServiceKm)} km o al año.
            </p>
          )}
        </Reveal>
      ))}
      {arrived && (
        <Reveal index={jobs.length}>
          <span aria-hidden className={dot} />
          <p className="label-caps text-muted">
            <time dateTime={todayIso(arrived)}>{formatDateLong(todayIso(arrived))}</time>
          </p>
          <h2 className="title-caps mt-1 text-xl">Ingreso al taller</h2>
          <Gallery photos={intake} label="Ingreso al taller" className="mt-4" />
        </Reveal>
      )}
    </ol>
  );
}
