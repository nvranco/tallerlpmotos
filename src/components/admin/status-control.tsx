"use client";

import { useOptimistic, useTransition } from "react";
import { setStatus } from "@/app/admin/_actions/jobs";
import type { JobStatus } from "@/db/schema";
import { cn } from "@/lib/cn";
import { STATUS_LABEL } from "@/lib/labels";

/** Control segmentado para el estado del trabajo. */
export function StatusControl({ jobId, status }: { jobId: number; status: JobStatus }) {
  const [optimistic, setOptimistic] = useOptimistic(status);
  const [pending, startTransition] = useTransition();
  return (
    <fieldset aria-busy={pending} className="grid grid-cols-3 gap-1 rounded-md bg-surface-2 p-1">
      <legend className="sr-only">Estado del trabajo</legend>
      {(Object.keys(STATUS_LABEL) as JobStatus[]).map((value) => (
        <button
          key={value}
          type="button"
          aria-pressed={optimistic === value}
          onClick={() =>
            startTransition(async () => {
              setOptimistic(value);
              await setStatus(jobId, value);
            })
          }
          className={cn(
            "label-caps min-h-11 rounded-sm px-1 transition-colors",
            optimistic === value ? "bg-accent text-white" : "text-muted hover:text-fg",
          )}
        >
          {STATUS_LABEL[value]}
        </button>
      ))}
    </fieldset>
  );
}
