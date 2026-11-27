import { caretAfterFormat } from "./plate";

/** Reescribe un campo mientras se tipea sin mandar el cursor al final. */
export function reformatInput(input: HTMLInputElement, format: (value: string) => string): string {
  const raw = input.value;
  const next = format(raw);
  if (next !== raw) {
    const caret = caretAfterFormat(raw, input.selectionStart ?? raw.length, next);
    input.value = next;
    input.setSelectionRange(caret, caret);
  }
  return next;
}
