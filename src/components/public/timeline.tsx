import { Gallery } from "@/components/gallery";
import type { Job, JobNote, JobPhoto } from "@/db/schema";
import { formatDateLong } from "@/lib/dates";
import { Reveal } from "./reveal";

export type TimelineJob = Job & { notes: JobNote[]; photos: JobPhoto[] };

const km = new Intl.NumberFormat("es-AR");

export function Timeline({ jobs }: { jobs: TimelineJob[] }) {
  return (
    <ol className="relative before:absolute before:top-2 before:bottom-0 before:left-[5px] before:w-px before:bg-line">
      {jobs.map((job, index) => (
        <Reveal key={job.id} index={index}>
          <span
            aria-hidden
            className="absolute top-1.5 left-0 size-[11px] rounded-full bg-accent ring-4 ring-bg"
          />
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
    </ol>
  );
}
