"use client";

import { useActionState } from "react";
import { saveTemplate } from "@/app/admin/_actions/templates";
import { Checkbox, Field, FormMessage, Input, Textarea } from "@/components/ui/field";
import { SubmitButton } from "@/components/ui/submit";
import type { ServiceTemplate } from "@/db/schema";
import { emptyState } from "@/lib/form-state";

export function TemplateForm({ template }: { template?: ServiceTemplate }) {
  const [state, action, pending] = useActionState(
    saveTemplate.bind(null, template?.id ?? null),
    emptyState,
  );
  return (
    <form action={action} className="flex flex-col gap-4">
      <Field label="Nombre" error={state.fields?.name}>
        <Input name="name" required defaultValue={state.values?.name ?? template?.name} />
      </Field>
      <Checkbox
        name="isService"
        label="Cuenta como service"
        defaultChecked={template?.isService ?? true}
      />
      <Field label="Qué incluye" hint="Un renglón por tarea.">
        <Textarea
          name="checklist"
          rows={8}
          defaultValue={state.values?.checklist ?? template?.checklist.join("\n")}
        />
      </Field>
      <FormMessage state={state} />
      <SubmitButton size="lg" pending={pending}>
        Guardar plantilla
      </SubmitButton>
    </form>
  );
}
