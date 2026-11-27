"use client";

import { Check, Plus } from "lucide-react";
import { useActionState, useEffect, useRef, useState } from "react";
import { updateJob } from "@/app/admin/_actions/jobs";
import { Button } from "@/components/ui/button";
import { Checkbox, Field, FormMessage, Input, Textarea } from "@/components/ui/field";
import { SubmitButton } from "@/components/ui/submit";
import { useFormErrors } from "@/components/ui/use-form-errors";
import type { Job, ServiceTemplate } from "@/db/schema";
import { emptyState } from "@/lib/form-state";
import { hasTemplate, withTemplates } from "@/lib/templates";
import { JOB_FORM_ID } from "./status-control";

export function JobForm({ job, templates }: { job: Job; templates: ServiceTemplate[] }) {
  const [state, action, pending] = useActionState(updateJob.bind(null, job.id), emptyState);
  const value = (key: keyof Job) => state.values?.[key] ?? String(job[key] ?? "");
  const { errors, formProps } = useFormErrors(state);

  const summaryRef = useRef<HTMLTextAreaElement>(null);
  const serviceRef = useRef<HTMLInputElement>(null);
  // Copia de lo que hay escrito, solo para saber qué plantillas ya están.
  const [summary, setSummary] = useState(job.publicSummary ?? "");
  useEffect(() => {
    // Al montar y cuando llega un resumen guardado: manda lo que muestra el cuadro.
    setSummary(summaryRef.current?.value ?? job.publicSummary ?? "");
  }, [job.publicSummary]);

  // Recién guardado: el botón lo confirma hasta que se vuelve a tocar algo.
  const [saved, setSaved] = useState(false);
  useEffect(() => setSaved(Boolean(state.ok)), [state]);

  /** Pega la lista al final, sin tocar lo escrito, y guarda todo el formulario. */
  function addTemplate(template: ServiceTemplate, form: HTMLFormElement | null) {
    const box = summaryRef.current;
    if (!box || !form || hasTemplate(box.value, template.name)) return;
    box.value = withTemplates(box.value.trimEnd() || null, [template]) ?? "";
    // Avisa del cambio: el cuadro crece y la plantilla queda marcada como agregada.
    box.dispatchEvent(new Event("input", { bubbles: true }));
    if (template.isService && serviceRef.current) serviceRef.current.checked = true;
    form.requestSubmit();
  }

  return (
    // Sin "key": cambiar de estado no borra lo que se está escribiendo.
    <form
      {...formProps}
      id={JOB_FORM_ID}
      onInput={(event) => {
        setSaved(false);
        formProps.onInput(event);
      }}
      action={action}
      className="flex flex-col gap-4"
    >
      {/* Lo completa el control de estado, arriba de la pantalla. */}
      <input type="hidden" name="status" defaultValue="" />
      <Field label="Título" error={errors.title}>
        <Input name="title" required defaultValue={value("title")} />
      </Field>
      <div className="grid grid-cols-2 gap-3">
        <Field label="Ingreso" error={errors.receivedAt}>
          <Input name="receivedAt" type="date" required defaultValue={value("receivedAt")} />
        </Field>
        {job.status !== "en_taller" && (
          <Field label="Finalizado" error={errors.finishedAt}>
            <Input name="finishedAt" type="date" defaultValue={value("finishedAt")} />
          </Field>
        )}
        <Field label="Kilometraje" error={errors.km}>
          <Input name="km" inputMode="numeric" defaultValue={value("km")} />
        </Field>
        <Field label="Próx. service (km)" error={errors.nextServiceKm}>
          <Input name="nextServiceKm" inputMode="numeric" defaultValue={value("nextServiceKm")} />
        </Field>
      </div>
      <Checkbox
        ref={serviceRef}
        name="isService"
        defaultChecked={job.isService}
        label="Es un service"
      />
      {templates.length > 0 && (
        <fieldset>
          <legend className="label-caps mb-1 text-muted">Plantillas</legend>
          <p className="text-sm text-faint">Suman su lista al final del resumen.</p>
          <div className="flex flex-col items-start">
            {templates.map((t) => {
              const added = hasTemplate(summary, t.name);
              return (
                <Button
                  key={t.id}
                  variant="ghost"
                  className="-ml-3 px-3 text-left text-fg"
                  disabled={added || pending}
                  onClick={(event) => addTemplate(t, event.currentTarget.form)}
                >
                  {added ? (
                    <Check aria-hidden />
                  ) : (
                    <Plus className="text-accent-text" aria-hidden />
                  )}
                  <span className="cap-center">{t.name}</span>
                  {added && <span className="sr-only">(ya agregada)</span>}
                </Button>
              );
            })}
          </div>
        </fieldset>
      )}
      <Field
        label="Resumen"
        hint="Se muestra en el historial del cliente."
        error={errors.publicSummary}
      >
        <Textarea
          ref={summaryRef}
          name="publicSummary"
          defaultValue={value("publicSummary")}
          onInput={(event) => setSummary(event.currentTarget.value)}
        />
      </Field>
      <Field label="Notas internas" hint="No las ve el cliente." error={errors.internalNotes}>
        <Textarea name="internalNotes" rows={2} defaultValue={value("internalNotes")} />
      </Field>
      {/* Solo los errores: que salió bien lo dice el propio botón. */}
      <FormMessage state={state.error ? state : {}} />
      <SubmitButton
        size="lg"
        pending={pending}
        variant={saved ? "light" : "primary"}
        className={saved ? "animate-pop" : undefined}
      >
        {saved && <Check className="animate-fade" aria-hidden />}
        <span key={String(saved)} aria-live="polite" className="animate-fade">
          {saved ? "Trabajo actualizado" : "Guardar datos"}
        </span>
      </SubmitButton>
    </form>
  );
}
