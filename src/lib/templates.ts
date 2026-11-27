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

/**
 * Una plantilla está agregada si su nombre figura como renglón del resumen: vale para las
 * elegidas al ingresar la moto, y si se borra el bloque se puede volver a sumar.
 */
export const hasTemplate = (summary: string, name: string) =>
  summary.split("\n").some((line) => line.trim() === name.trim());
