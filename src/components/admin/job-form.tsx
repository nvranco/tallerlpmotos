"use client";

import { useActionState } from "react";
import { updateJob } from "@/app/admin/_actions/jobs";
import { Checkbox, Field, FormMessage, Input, Textarea } from "@/components/ui/field";
import { SubmitButton } from "@/components/ui/submit";
import type { Job } from "@/db/schema";
import { emptyState } from "@/lib/form-state";

export function JobForm({ job }: { job: Job }) {
  const [state, action, pending] = useActionState(updateJob.bind(null, job.id), emptyState);
  const value = (key: keyof Job) => state.values?.[key] ?? String(job[key] ?? "");
  return (
    <form action={action} className="flex flex-col gap-4">
      <Field label="Título" error={state.fields?.title}>
        <Input name="title" required defaultValue={value("title")} />
      </Field>
      <div className="grid grid-cols-2 gap-3">
        <Field label="Ingreso" error={state.fields?.receivedAt}>
          <Input name="receivedAt" type="date" required defaultValue={value("receivedAt")} />
        </Field>
        {job.status !== "en_taller" && (
          <Field label="Finalizado" error={state.fields?.finishedAt}>
            <Input name="finishedAt" type="date" defaultValue={value("finishedAt")} />
          </Field>
        )}
        <Field label="Kilometraje" error={state.fields?.km}>
          <Input name="km" inputMode="numeric" defaultValue={value("km")} />
        </Field>
        <Field label="Próx. service (km)" error={state.fields?.nextServiceKm}>
          <Input name="nextServiceKm" inputMode="numeric" defaultValue={value("nextServiceKm")} />
        </Field>
      </div>
      <Checkbox name="isService" defaultChecked={job.isService} label="Es un service" />
      <Field label="Resumen" hint="Se muestra en el historial del cliente.">
        <Textarea name="publicSummary" defaultValue={value("publicSummary")} />
      </Field>
      <Field label="Notas internas" hint="No las ve el cliente.">
        <Textarea name="internalNotes" rows={2} defaultValue={value("internalNotes")} />
      </Field>
      <FormMessage state={state} />
      <SubmitButton size="lg" pending={pending}>
        Guardar datos
      </SubmitButton>
    </form>
  );
}
