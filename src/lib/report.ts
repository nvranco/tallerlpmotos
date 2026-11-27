/** Reglas del PDF del historial (puras, para poder probarlas). */

/** Los comentarios sobre el próximo service no forman parte del historial impreso. */
export const aboutNextService = (text: string) => /pr[oó]xim[oa] (service|servicio)/i.test(text);

export interface SummaryBlock {
  /** Lista de tareas (renglones con viñeta): se imprime en dos columnas. */
  tasks: boolean;
  lines: string[];
}

/** Separa el resumen en párrafos y listas de tareas. */
export function summaryBlocks(summary: string): SummaryBlock[] {
  const blocks: SummaryBlock[] = [];
  for (const line of summary
    .split("\n")
    .map((l) => l.trim())
    .filter(Boolean)) {
    const tasks = line.startsWith("•");
    const last = blocks.at(-1);
    if (last && last.tasks === tasks) last.lines.push(line);
    else blocks.push({ tasks, lines: [line] });
  }
  return blocks;
}
