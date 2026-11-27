"use client";

import { useActionState, useEffect, useRef, useState } from "react";
import { createMoto, updateMoto } from "@/app/admin/_actions/motos";
import { BrandIcon } from "@/components/brand/brand-icon";
import { Field, FormMessage, Input, Select } from "@/components/ui/field";
import { SubmitButton } from "@/components/ui/submit";
import { useFormErrors } from "@/components/ui/use-form-errors";
import type { Motorcycle } from "@/db/schema";
import { BRANDS } from "@/lib/brands";
import { emptyState, type FormState } from "@/lib/form-state";
import { formatPlate } from "@/lib/plate";
import { reformatInput } from "@/lib/reformat-input";
import { ClientFields } from "./client-fields";
import { PhotoPick } from "./photo-pick";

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
  const [photo, setPhoto] = useState<File | null>(null);
  const [state, action, pending] = useActionState(
    moto
      ? updateMoto.bind(null, moto.id)
      : (previous: FormState, data: FormData) => {
          // La foto elegida viaja aunque el campo se haya vaciado tras un error.
          if (photo) data.set("photo", photo);
          return createMoto(previous, data);
        },
    emptyState,
  );
  const [brand, setBrand] = useState<string>(moto?.brand ?? "");
  const [clientId, setClientId] = useState(moto?.clientId ?? defaultClientId);
  const brandRef = useRef<HTMLSelectElement>(null);
  const ownerRef = useRef<HTMLSelectElement>(null);
  // Lo elegido antes de que cargara la página está en el campo pero no en el estado.
  useEffect(() => {
    if (brandRef.current) setBrand(brandRef.current.value);
    if (ownerRef.current) setClientId(Number(ownerRef.current.value));
  }, []);

  const value = (key: "model" | "year" | "color" | "nextServiceDate") =>
    state.values?.[key] ?? moto?.[key] ?? "";

  const { errors, formProps } = useFormErrors(state);
  return (
    <form {...formProps} action={action} className="flex flex-col gap-4">
      {thenJob && <input type="hidden" name="next" value="trabajo" />}
      <fieldset className="flex flex-col gap-4">
        <legend className="label-caps mb-3 text-accent-text">Moto</legend>
        <Field label="Patente" error={errors.plate}>
          <Input
            name="plate"
            required
            autoComplete="off"
            autoCapitalize="characters"
            spellCheck={false}
            placeholder="A12 3BCD"
            maxLength={9}
            className="uppercase tracking-[0.12em]"
            // Sin "value": así no se pierde lo escrito antes de que cargue la página.
            defaultValue={formatPlate(state.values?.plate ?? moto?.plate ?? "")}
            // Solo letras y números, en mayúsculas y separados como en la chapa.
            onChange={(e) => reformatInput(e.target, formatPlate)}
          />
        </Field>
        <div className="flex items-end gap-3">
          <Field label="Marca" error={errors.brand} className="flex-1">
            <Select
              ref={brandRef}
              name="brand"
              required
              value={brand}
              onChange={(e) => setBrand(e.target.value)}
            >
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
        <Field label="Modelo" error={errors.model}>
          <Input name="model" required placeholder="CG 150 Titan" defaultValue={value("model")} />
        </Field>
        <div className="grid grid-cols-2 gap-3">
          <Field label="Año" error={errors.year}>
            <Input name="year" inputMode="numeric" maxLength={4} defaultValue={value("year")} />
          </Field>
          <Field label="Color">
            <Input name="color" defaultValue={value("color")} />
          </Field>
        </div>
        {!moto && (
          <PhotoPick photo={photo} onPick={setPhoto} error={photo ? undefined : errors.photo} />
        )}
        <Field
          label="Próximo service"
          error={errors.nextServiceDate}
          hint="Opcional. Al finalizar un service se calcula solo (un año después)."
        >
          <Input name="nextServiceDate" type="date" defaultValue={value("nextServiceDate")} />
        </Field>
      </fieldset>

      <fieldset className="mt-2 flex flex-col gap-4">
        <legend className="label-caps mb-3 text-accent-text">Cliente</legend>
        <Field label="Dueño">
          <Select
            ref={ownerRef}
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
        {!moto && clientId === 0 && <ClientFields state={state} errors={errors} />}
      </fieldset>

      <FormMessage state={state} />
      <SubmitButton size="lg" pending={pending}>
        {moto ? "Guardar cambios" : "Cargar moto"}
      </SubmitButton>
    </form>
  );
}
