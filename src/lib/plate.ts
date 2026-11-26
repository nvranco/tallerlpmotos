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

export function normalizePlate(input: string): string {
  return input
    .toUpperCase()
    .replace(/[^A-Z0-9]/g, "")
    .slice(0, 7);
}

export function isValidPlate(input: string): boolean {
  const plate = normalizePlate(input);
  return PLATE_PATTERNS.some((pattern) => pattern.test(plate));
}

/** "A123BCD" → "A123 BCD", "123ABC" → "123 ABC". */
export function formatPlate(input: string): string {
  const plate = normalizePlate(input);
  if (/^[A-Z]\d{3}[A-Z]{3}$/.test(plate)) return `${plate.slice(0, 4)} ${plate.slice(4)}`;
  if (/^[A-Z]{2}\d{3}[A-Z]{2}$/.test(plate)) {
    return `${plate.slice(0, 2)} ${plate.slice(2, 5)} ${plate.slice(5)}`;
  }
  if (plate.length === 6) return `${plate.slice(0, 3)} ${plate.slice(3)}`;
  return plate;
}
