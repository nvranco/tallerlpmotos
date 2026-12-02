import { Pencil, Plus, Trash2 } from "lucide-react";
import type { Metadata } from "next";
import { deleteTemplate } from "@/app/admin/_actions/templates";
import { PageHeader, Section } from "@/components/admin/page-header";
import { TemplateForm } from "@/components/admin/template-form";
import { Button } from "@/components/ui/button";
import { ConfirmAction } from "@/components/ui/confirm";
import { Sheet } from "@/components/ui/sheet";
import { requireViewer } from "@/lib/auth";
import { listTemplates } from "@/lib/queries";

export const metadata: Metadata = { title: "Plantillas" };

export default async function Templates() {
  await requireViewer();
  const templates = await listTemplates();
  return (
    <div className="mx-auto flex max-w-2xl flex-col gap-8">
      <div className="-mb-8">
        <PageHeader title="Plantillas" back="/admin" backLabel="Inicio" />
      </div>
      <Sheet
        title="Nueva plantilla"
        trigger={
          <Button size="lg">
            <Plus aria-hidden />
            <span className="cap-center">Nueva plantilla</span>
          </Button>
        }
      >
        <TemplateForm />
      </Sheet>
      {templates.map((t) => (
        <Section
          key={t.id}
          title={t.name}
          aside={
            <span className="-mr-3 flex">
              <Sheet
                title="Editar plantilla"
                trigger={
                  <Button variant="ghost" size="icon" aria-label={`Editar ${t.name}`}>
                    <Pencil aria-hidden />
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
            </span>
          }
        >
          {t.checklist.length > 0 && (
            <ul className="list-disc pl-5 text-sm text-muted marker:text-accent">
              {t.checklist.map((line) => (
                <li key={line}>{line}</li>
              ))}
            </ul>
          )}
        </Section>
      ))}
    </div>
  );
}
