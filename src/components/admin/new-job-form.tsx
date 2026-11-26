"use client";

import { useActionState } from "react";
import { createJob } from "@/app/admin/_actions/jobs";
import { Checkbox, Field, FormMessage, Input, Textarea } from "@/components/ui/field";
import { SubmitButton } from "@/components/ui/submit";
import type { ServiceTemplate } from "@/db/schema";
import { emptyState } from "@/lib/form-state";

export function NewJobForm({
  motorcycleId,
  templates,
  today,
}: {
  motorcycleId: number;
  templates: ServiceTemplate[];
  today: string;
}) {
  const [state, action, pending] = useActionState(createJob.bind(null, motorcycleId), emptyState);
  return (
    <form action={action} className="flex flex-col gap-4">
      <Field label="Qué hay que hacer" error={state.fields?.title}>
        <Input
          name="title"
          required
          placeholder="Service anual, cambio de dirección…"
          defaultValue={state.values?.title}
        />
      </Field>
      <div className="grid grid-cols-2 gap-3">
        <Field label="Ingreso" error={state.fields?.receivedAt}>
          <Input
            name="receivedAt"
            type="date"
            required
            defaultValue={state.values?.receivedAt ?? today}
          />
        </Field>
        <Field label="Kilometraje" error={state.fields?.km}>
          <Input name="km" inputMode="numeric" defaultValue={state.values?.km} />
        </Field>
      </div>
      {templates.length > 0 && (
        <fieldset>
          <legend className="label-caps mb-2 text-muted">Sumar plantillas</legend>
          <div className="flex flex-col gap-2">
            {templates.map((t) => (
              <label
                key={t.id}
                className="flex min-h-13 cursor-pointer items-center gap-3 rounded-md border border-line px-3.5 has-checked:border-accent has-checked:bg-accent/15"
              >
                <input
                  type="checkbox"
                  name="template"
                  value={t.id}
                  className="size-5 accent-accent"
                />
                <span className="flex-1">{t.name}</span>
              </label>
            ))}
          </div>
        </fieldset>
      )}
      <Checkbox name="isService" label="Es un service (programa el próximo en un año)" />
      <Field label="Notas internas" hint="No las ve el cliente.">
        <Textarea name="internalNotes" rows={2} defaultValue={state.values?.internalNotes} />
      </Field>
      <FormMessage state={state} />
      <SubmitButton size="lg" pending={pending}>
        Ingresar al taller
      </SubmitButton>
    </form>
  );
}
