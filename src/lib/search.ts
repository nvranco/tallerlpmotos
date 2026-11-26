const clean = (value: string) =>
  value
    .normalize("NFD")
    .replace(/\p{Diacritic}/gu, "")
    .toLowerCase();

/** Busca sin importar acentos, mayúsculas ni espacios (patentes y teléfonos). */
export function matches(query: string, haystack: readonly (string | null | undefined)[]): boolean {
  const text = clean(haystack.filter(Boolean).join(" "));
  const compact = text.replace(/[\s-]/g, "");
  return clean(query)
    .split(/\s+/)
    .filter(Boolean)
    .every((word) => text.includes(word) || compact.includes(word.replace(/-/g, "")));
}
