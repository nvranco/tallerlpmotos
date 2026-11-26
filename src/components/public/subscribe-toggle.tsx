"use client";

import { Switch } from "radix-ui";
import { useId, useOptimistic, useTransition } from "react";
import { setSubscription } from "@/app/(public)/moto/[plate]/actions";

export function SubscribeToggle({
  plate,
  email,
  enabled,
}: {
  plate: string;
  email: string;
  enabled: boolean;
}) {
  const [optimistic, setOptimistic] = useOptimistic(enabled);
  const [, startTransition] = useTransition();
  const id = useId();

  return (
    <div className="flex items-center justify-between gap-4 rounded-md bg-surface p-4">
      <label htmlFor={id} className="min-w-0">
        <span className="block">Avisos por mail</span>
        <span className="block truncate text-sm text-muted">
          {optimistic ? `Service y novedades a ${email}` : "Desactivados"}
        </span>
      </label>
      <Switch.Root
        id={id}
        checked={optimistic}
        onCheckedChange={(checked) =>
          startTransition(async () => {
            setOptimistic(checked);
            await setSubscription(plate, checked);
          })
        }
        className="relative h-8 w-13 shrink-0 rounded-full bg-white/20 transition-colors after:absolute after:-inset-2 data-[state=checked]:bg-accent"
      >
        <Switch.Thumb className="block size-7 translate-x-0.5 rounded-full bg-white shadow transition-transform data-[state=checked]:translate-x-[1.375rem]" />
      </Switch.Root>
    </div>
  );
}
