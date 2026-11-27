import { Trash2 } from "lucide-react";
import { deleteNote, deletePhoto, setCoverPhoto } from "@/app/admin/_actions/job-content";
import { Gallery } from "@/components/gallery";
import { Button } from "@/components/ui/button";
import { ConfirmAction } from "@/components/ui/confirm";
import type { Job, JobNote, JobPhoto } from "@/db/schema";
import { CoverStar, photoChip } from "./cover-star";
import { NoteForm } from "./note-form";
import { Section } from "./page-header";
import { PhotoUploader } from "./photo-uploader";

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
        <CoverStar action={setCoverPhoto.bind(null, job.id, photo.id)} pressed={photo.isCover} />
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
                <span className={photoChip}>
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
