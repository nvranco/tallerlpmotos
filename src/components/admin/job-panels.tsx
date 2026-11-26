import { Plus, Trash2 } from "lucide-react";
import { applyTemplate, deleteNote, deletePhoto } from "@/app/admin/_actions/job-content";
import { Gallery } from "@/components/gallery";
import { Button } from "@/components/ui/button";
import { ConfirmAction } from "@/components/ui/confirm";
import { SubmitButton } from "@/components/ui/submit";
import type { Job, JobNote, JobPhoto, ServiceTemplate } from "@/db/schema";
import { NoteForm } from "./note-form";
import { Panel } from "./page-header";
import { PhotoUploader } from "./photo-uploader";

export function TemplatesPanel({
  jobId,
  templates,
}: {
  jobId: number;
  templates: ServiceTemplate[];
}) {
  if (templates.length === 0) return null;
  return (
    <Panel title="Plantillas">
      <p className="mb-3 text-sm text-muted">Suma la lista de tareas al resumen del trabajo.</p>
      <div className="flex flex-wrap gap-2">
        {templates.map((t) => (
          <form key={t.id} action={applyTemplate.bind(null, jobId, t.id)}>
            <SubmitButton variant="outline">
              <Plus aria-hidden />
              {t.name}
            </SubmitButton>
          </form>
        ))}
      </div>
    </Panel>
  );
}

export function NotesPanel({ jobId, notes }: { jobId: number; notes: JobNote[] }) {
  return (
    <Panel title="Comentarios" aside={<span>{notes.length}</span>}>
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
    </Panel>
  );
}

export function PhotosPanel({ job, photos }: { job: Job; photos: JobPhoto[] }) {
  const actions = Object.fromEntries(
    photos.map((photo) => [
      photo.id,
      <div key={photo.id} className="absolute top-0 right-0">
        <ConfirmAction
          title="Borrar foto"
          description="La foto se elimina definitivamente."
          confirmLabel="Borrar"
          action={deletePhoto.bind(null, job.id, photo.id)}
          trigger={
            <button
              type="button"
              aria-label="Borrar foto"
              className="grid size-11 place-items-center rounded-bl-md bg-black/70"
            >
              <Trash2 className="size-4" aria-hidden />
            </button>
          }
        />
      </div>,
    ]),
  );
  return (
    <Panel title="Fotos" aside={<span>{photos.length}</span>}>
      <Gallery photos={photos} label={job.title} actions={actions} className="mb-4" />
      <PhotoUploader jobId={job.id} />
    </Panel>
  );
}
