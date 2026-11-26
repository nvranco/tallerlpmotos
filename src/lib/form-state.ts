export interface FormState {
  error?: string;
  ok?: string;
  /** Errores por campo. */
  fields?: Record<string, string>;
  /** Lo que se había tipeado, para no vaciar el formulario si hay un error. */
  values?: Record<string, string>;
}

export const emptyState: FormState = {};
