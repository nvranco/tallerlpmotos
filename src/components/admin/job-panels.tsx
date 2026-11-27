import { Plus, Star, Trash2 } from "lucide-react";
import {
  applyTemplate,
  deleteNote,
  deletePhoto,
  setCoverPhoto,
} from "@/app/admin/_actions/job-content";
import { Gallery } from "@/components/gallery";
import { Button } from "@/components/ui/button";
import { ConfirmAction } from "@/components/ui/confirm";
import { SubmitButton } from "@/components/ui/submit";
import type { Job, JobNote, JobPhoto, ServiceTemplate } from "@/db/schema";
import { NoteForm } from "./note-form";
import { Section } from "./page-header";
import { PhotoUploader } from "./photo-uploader";

/** Círculo chico sobre la foto; el botón que lo contiene mantiene los 44px para el dedo. */
const chip = "grid size-7 place-items-center rounded-full bg-black/65";

export function TemplatesPanel({
  jobId,
  templates,
}: {
  jobId: number;
  templates: ServiceTemplate[];
}) {
  if (templates.length === 0) return null;
  return (
    <Section title="Plantillas">
      <p className="mb-3 text-sm text-muted">Suma la lista de tareas al resumen del trabajo.</p>
      <div className="flex flex-col items-start">
        {templates.map((t) => (
          <form key={t.id} action={applyTemplate.bind(null, jobId, t.id)}>
            <SubmitButton variant="ghost" className="-ml-3 px-3 text-fg">
              <Plus className="text-accent-text" aria-hidden />
              <span className="cap-center">{t.name}</span>
            </SubmitButton>
          </form>
        ))}
      </div>
    </Section>
  );
}

export function NotesPanel({ jobId, notes }: { jobId: number; notes: JobNote[] }) {
  return (
    <Section title="Comentarios" aside={notes.length}>
      {notes.length > 0 && (
        <ul className="mb-4 flex flex-col gap-3">
          {notes.map((note) => (
            <li key={note.id} className="flex items-start gap-2 border-l-2 border-accent pl-3">
              <p className="min-w-0 flex-1 py-2 whitespace-pre-line">{note.body}</p>
              <ConfirmAction
                title="Borrar comentario"
                description="El cliente deja de verlo."
                confirmLabel="Borrar"
                action={deleteNote.bind(null, jobId, note.id)}
                trigger={
                  <Button variant="destructive" size="icon" aria-label="Borrar comentario">
                    <Trash2 aria-hidden />
                  </Button>
                }
              />
            </li>
          ))}
        </ul>
      )}
      <NoteForm jobId={jobId} />
    </Section>
  );
}

export function PhotosPanel({ job, photos }: { job: Job; photos: JobPhoto[] }) {
  const actions = Object.fromEntries(
    photos.map((photo) => [
      photo.id,
      <div key={photo.id}>
        <form action={setCoverPhoto.bind(null, job.id, photo.id)} className="absolute top-0 left-0">
          <button
            type="submit"
            aria-pressed={photo.isCover}
            aria-label="Usar como foto de la moto"
            className="grid size-11 place-items-center aria-pressed:text-[#ffd60a] aria-pressed:[&_svg]:fill-current"
          >
            <span className={chip}>
              <Star className="size-4" aria-hidden />
            </span>
          </button>
        </form>
        <div className="absolute top-0 right-0">
          <ConfirmAction
            title="Borrar foto"
            description="La foto se elimina definitivamente."
            confirmLabel="Borrar"
            action={deletePhoto.bind(null, job.id, photo.id)}
            trigger={
              <button
                type="button"
                aria-label="Borrar foto"
                className="grid size-11 place-items-center"
              >
                <span className={chip}>
                  <Trash2 className="size-4" aria-hidden />
                </span>
              </button>
            }
          />
        </div>
      </div>,
    ]),
  );
  return (
    <Section title="Fotos" aside={photos.length}>
      <Gallery photos={photos} label={job.title} actions={actions} className="mb-4" />
      {photos.length > 0 && (
        <p className="mb-3 text-sm text-muted">
          La estrella elige la foto grande de la moto.
          {job.status === "en_taller" && " El cliente la ve cuando finalizás el trabajo."}
        </p>
      )}
      <PhotoUploader jobId={job.id} />
    </Section>
  );
}
