import { Pencil, Plus, Trash2 } from "lucide-react";
import type { Metadata } from "next";
import { deleteTemplate } from "@/app/admin/_actions/templates";
import { PageHeader, Panel } from "@/components/admin/page-header";
import { TemplateForm } from "@/components/admin/template-form";
import { Button } from "@/components/ui/button";
import { ConfirmAction } from "@/components/ui/confirm";
import { Sheet } from "@/components/ui/sheet";
import { requireAdmin } from "@/lib/auth";
import { listTemplates } from "@/lib/queries";

export const metadata: Metadata = { title: "Plantillas" };

export default async function Templates() {
  await requireAdmin();
  const templates = await listTemplates();
  return (
    <div className="mx-auto flex max-w-2xl flex-col gap-4">
      <PageHeader title="Plantillas" back="/admin" backLabel="Inicio" />
      <Sheet
        title="Nueva plantilla"
        trigger={
          <Button size="lg">
            <Plus aria-hidden />
            Nueva plantilla
          </Button>
        }
      >
        <TemplateForm />
      </Sheet>
      {templates.map((t) => (
        <Panel key={t.id} title={t.name}>
          {t.checklist.length > 0 && (
            <ul className="mb-3 list-disc pl-5 text-sm text-muted marker:text-accent">
              {t.checklist.map((line) => (
                <li key={line}>{line}</li>
              ))}
            </ul>
          )}
          <div className="flex justify-end gap-2">
            <Sheet
              title="Editar plantilla"
              trigger={
                <Button variant="secondary">
                  <Pencil aria-hidden />
                  Editar
                </Button>
              }
            >
              <TemplateForm template={t} />
            </Sheet>
            <ConfirmAction
              title="Borrar plantilla"
              description={`Se borra "${t.name}". Los trabajos que ya la usaron no cambian.`}
              confirmLabel="Borrar"
              action={deleteTemplate.bind(null, t.id)}
              trigger={
                <Button variant="destructive" size="icon" aria-label={`Borrar ${t.name}`}>
                  <Trash2 aria-hidden />
                </Button>
              }
            />
          </div>
        </Panel>
      ))}
    </div>
  );
}
