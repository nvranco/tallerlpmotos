import type { Metadata } from "next";
import Link from "next/link";
import { PageHeader } from "@/components/admin/page-header";
import { buttonClass } from "@/components/ui/button";
import { requireViewer } from "@/lib/auth";

export const metadata: Metadata = { title: "Solo lectura" };

/** A donde cae la demo cuando intenta cambiar algo. */
export default async function ReadOnly() {
  await requireViewer();
  return (
    <>
      <PageHeader title="Solo lectura" back="/admin" backLabel="Clientes" />
      <div className="flex max-w-md flex-col items-start gap-5">
        <p className="text-muted">
          Esta es una demo: se puede mirar todo, pero no cambiar nada. Lo que probaste no se guardó.
        </p>
        <Link href="/admin" className={buttonClass({ size: "lg" })}>
          <span className="cap-center">Volver al panel</span>
        </Link>
      </div>
    </>
  );
}
