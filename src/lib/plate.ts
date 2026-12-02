/**
 * Patentes de moto argentinas:
 *  - Mercosur (desde 2016): letra + 3 números + 3 letras → A123BCD
 *  - Anterior: 3 números + 3 letras → 123ABC
 * También se aceptan formatos de auto (ABC123, AB123CD) por si entra un triciclo o similar.
 */
const PLATE_PATTERNS = [
  /^[A-Z]\d{3}[A-Z]{3}$/,
  /^\d{3}[A-Z]{3}$/,
  /^[A-Z]{3}\d{3}$/,
  /^[A-Z]{2}\d{3}[A-Z]{2}$/,
] as const;

/** Patentes fuera de formato que se cargan a propósito: SLA TVTN es la moto de la demo de Turno Noche. */
const SPECIAL_PLATES = new Set(["SLATVTN"]);

export function normalizePlate(input: string): string {
  return input
    .toUpperCase()
    .replace(/[^A-Z0-9]/g, "")
    .slice(0, 7);
}

export function isValidPlate(input: string): boolean {
  const plate = normalizePlate(input);
  return SPECIAL_PLATES.has(plate) || PLATE_PATTERNS.some((pattern) => pattern.test(plate));
}

/**
 * Como se lee en la chapa de moto: tres caracteres y después el resto
 * ("A123BCD" → "A12 3BCD", "123ABC" → "123 ABC"). Sirve también mientras se tipea.
 */
export function formatPlate(input: string): string {
  const plate = normalizePlate(input);
  // Auto Mercosur (AB 123 CD), por si entra algo que no es moto.
  if (/^[A-Z]{2}[0-9]{3}[A-Z]{2}$/.test(plate)) {
    return `${plate.slice(0, 2)} ${plate.slice(2, 5)} ${plate.slice(5)}`;
  }
  return plate.length > 3 ? `${plate.slice(0, 3)} ${plate.slice(3)}` : plate;
}

/**
 * En el buscador del taller se escriben nombres, teléfonos o patentes: solo cuando lo
 * tipeado arranca como una patente se pasa a mayúsculas y se separa como la chapa.
 */
export function formatSearchQuery(input: string): string {
  const compact = input.replace(/ /g, "");
  const looksLikePlate =
    /^[a-z][0-9][a-z0-9]{0,5}$/i.test(compact) || /^[0-9]{3}[a-z]{1,3}$/i.test(compact);
  return looksLikePlate ? formatPlate(compact) : input;
}

export interface MaskCell {
  char: string;
  /** false = todavía es parte del ejemplo de fondo. */
  typed: boolean;
}

/**
 * Campo de patente como máscara: el ejemplo queda de fondo y cada letra tipeada lo va
 * reemplazando de izquierda a derecha. `caret` es la próxima posición a completar.
 */
export function plateMask(input: string): { cells: MaskCell[]; caret: number | null } {
  const typed = formatPlate(input);
  // Si empieza con número es el formato anterior.
  const sample = /^[0-9]/.test(typed) ? "123 ABC" : "A12 3BCD";
  const length = Math.max(sample.length, typed.length);
  const cells = Array.from({ length }, (_, i) => ({
    char: typed[i] ?? sample[i] ?? "",
    typed: i < typed.length,
  }));
  let caret = typed.length;
  if (cells[caret]?.char === " ") caret += 1;
  return { cells, caret: normalizePlate(input).length < 7 && caret < length ? caret : null };
}

/**
 * Dónde dejar el cursor después de reformatear: detrás de la misma cantidad de letras y
 * números que tenía a la izquierda (los espacios pueden haberse movido).
 */
export function caretAfterFormat(raw: string, caret: number, formatted: string): number {
  let pending = raw.slice(0, caret).replaceAll(" ", "").length;
  let position = 0;
  while (position < formatted.length && pending > 0) {
    if (formatted[position] !== " ") pending -= 1;
    position += 1;
  }
  return position;
}
