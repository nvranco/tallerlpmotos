"use client";

import { useActionState } from "react";
import { updateClient } from "@/app/admin/_actions/motos";
import { FormMessage } from "@/components/ui/field";
import { SubmitButton } from "@/components/ui/submit";
import { useFormErrors } from "@/components/ui/use-form-errors";
import type { Client } from "@/db/schema";
import { emptyState } from "@/lib/form-state";
import { ClientFields } from "./client-fields";

export function ClientForm({ client }: { client: Client }) {
  const [state, action, pending] = useActionState(updateClient.bind(null, client.id), emptyState);
  const { errors, formProps } = useFormErrors(state);
  return (
    <form {...formProps} action={action} className="flex flex-col gap-4">
      <ClientFields state={state} errors={errors} client={client} />
      <FormMessage state={state} />
      <SubmitButton size="lg" pending={pending}>
        Guardar cliente
      </SubmitButton>
    </form>
  );
}
