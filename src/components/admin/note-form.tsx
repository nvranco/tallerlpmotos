"use client";

import { useActionState } from "react";
import { addNote } from "@/app/admin/_actions/job-content";
import { Field, FormMessage, Textarea } from "@/components/ui/field";
import { SubmitButton } from "@/components/ui/submit";
import { useFormErrors } from "@/components/ui/use-form-errors";
import { emptyState } from "@/lib/form-state";

export function NoteForm({ jobId }: { jobId: number }) {
  const [state, action, pending] = useActionState(addNote.bind(null, jobId), emptyState);
  const { errors, formProps } = useFormErrors(state);
  return (
    <form {...formProps} action={action} className="flex flex-col gap-3">
      <Field label="Comentario para el cliente" error={errors.body}>
        <Textarea
          name="body"
          required
          placeholder="Las pastillas estaban al límite, las cambiamos."
          defaultValue={state.values?.body}
        />
      </Field>
      <FormMessage state={state.error ? state : {}} />
      <SubmitButton
        variant="ghost"
        className="-mr-3 self-end px-3 text-accent-text"
        pending={pending}
      >
        Publicar comentario
      </SubmitButton>
    </form>
  );
}
