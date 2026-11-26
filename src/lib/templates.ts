/** Suma al resumen del trabajo la lista de tareas de las plantillas elegidas. */
export function withTemplates(
  summary: string | null,
  templates: readonly { name: string; checklist: readonly string[] }[],
): string | null {
  const blocks = templates.map((t) =>
    [t.name, ...t.checklist.map((line) => `• ${line}`)].join("\n"),
  );
  return [summary, ...blocks].filter(Boolean).join("\n\n") || null;
}
