import { ChevronRight } from "lucide-react";
import Link from "next/link";
import type { Job } from "@/db/schema";
import { formatDate } from "@/lib/dates";
import { STATUS_LABEL } from "@/lib/labels";

export function JobList({ jobs }: { jobs: Job[] }) {
  if (jobs.length === 0) {
    return <p className="text-center text-sm text-muted">Todavía no tiene trabajos.</p>;
  }
  return (
    <ul className="-my-2 divide-y divide-line">
      {jobs.map((job) => (
        <li key={job.id}>
          <Link href={`/admin/trabajos/${job.id}`} className="flex items-center gap-3 py-3">
            <span className="min-w-0 flex-1">
              <span className="block truncate">{job.title}</span>
              <span className="block text-sm text-muted">
                {formatDate(job.finishedAt ?? job.receivedAt)} ·{" "}
                <span className={job.status === "en_taller" ? "text-warn" : undefined}>
                  {STATUS_LABEL[job.status]}
                </span>
              </span>
            </span>
            <ChevronRight className="size-5 shrink-0 text-faint" aria-hidden />
          </Link>
        </li>
      ))}
    </ul>
  );
}
