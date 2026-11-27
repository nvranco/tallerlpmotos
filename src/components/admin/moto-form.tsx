"use client";

import { useActionState, useState } from "react";
import { createMoto, updateMoto } from "@/app/admin/_actions/motos";
import { BrandIcon } from "@/components/brand/brand-icon";
import { Field, FormMessage, Input, Select } from "@/components/ui/field";
import { SubmitButton } from "@/components/ui/submit";
import type { Motorcycle } from "@/db/schema";
import { BRANDS } from "@/lib/brands";
import { emptyState } from "@/lib/form-state";
import { formatPlate } from "@/lib/plate";
import { ClientFields } from "./client-fields";

export function MotoForm({
  moto,
  clients,
  defaultClientId = 0,
  thenJob = false,
}: {
  moto?: Motorcycle;
  clients: { id: number; name: string }[];
  defaultClientId?: number;
  thenJob?: boolean;
}) {
  const [state, action, pending] = useActionState(
    moto ? updateMoto.bind(null, moto.id) : createMoto,
    emptyState,
  );
  const [brand, setBrand] = useState<string>(moto?.brand ?? "");
  const [clientId, setClientId] = useState(moto?.clientId ?? defaultClientId);
  const [plate, setPlate] = useState(() => formatPlate(moto?.plate ?? ""));

  const value = (key: "model" | "year" | "color" | "nextServiceDate") =>
    state.values?.[key] ?? moto?.[key] ?? "";

  return (
    <form action={action} className="flex flex-col gap-4">
      {thenJob && <input type="hidden" name="next" value="trabajo" />}
      <fieldset className="flex flex-col gap-4">
        <legend className="label-caps mb-3 text-accent-text">Moto</legend>
        <Field label="Patente" error={state.fields?.plate}>
          <Input
            name="plate"
            required
            autoComplete="off"
            autoCapitalize="characters"
            spellCheck={false}
            placeholder="A12 3BCD"
            maxLength={9}
            className="uppercase tracking-[0.12em]"
            value={plate}
            // Solo letras y números, en mayúsculas y separados como en la chapa.
            onChange={(e) => setPlate(formatPlate(e.target.value))}
          />
        </Field>
        <div className="flex items-end gap-3">
          <Field label="Marca" error={state.fields?.brand} className="flex-1">
            <Select name="brand" required value={brand} onChange={(e) => setBrand(e.target.value)}>
              <option value="" disabled>
                Elegir…
              </option>
              {BRANDS.map((b) => (
                <option key={b.slug} value={b.slug}>
                  {b.name}
                </option>
              ))}
            </Select>
          </Field>
          {brand && <BrandIcon brand={brand} className="h-12 w-20 shrink-0" />}
        </div>
        <Field label="Modelo" error={state.fields?.model}>
          <Input name="model" required placeholder="CG 150 Titan" defaultValue={value("model")} />
        </Field>
        <div className="grid grid-cols-2 gap-3">
          <Field label="Año" error={state.fields?.year}>
            <Input name="year" inputMode="numeric" maxLength={4} defaultValue={value("year")} />
          </Field>
          <Field label="Color">
            <Input name="color" defaultValue={value("color")} />
          </Field>
        </div>
        <Field
          label="Próximo service"
          error={state.fields?.nextServiceDate}
          hint="Opcional. Al finalizar un service se calcula solo (un año después)."
        >
          <Input name="nextServiceDate" type="date" defaultValue={value("nextServiceDate")} />
        </Field>
      </fieldset>

      <fieldset className="mt-2 flex flex-col gap-4">
        <legend className="label-caps mb-3 text-accent-text">Cliente</legend>
        <Field label="Dueño">
          <Select
            name="clientId"
            value={clientId}
            onChange={(e) => setClientId(Number(e.target.value))}
          >
            {!moto && <option value={0}>Cliente nuevo</option>}
            {clients.map((c) => (
              <option key={c.id} value={c.id}>
                {c.name}
              </option>
            ))}
          </Select>
        </Field>
        {!moto && clientId === 0 && <ClientFields state={state} />}
      </fieldset>

      <FormMessage state={state} />
      <SubmitButton size="lg" pending={pending}>
        {moto ? "Guardar cambios" : "Cargar moto"}
      </SubmitButton>
    </form>
  );
}
