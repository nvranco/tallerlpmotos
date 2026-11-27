/** Mismos colores y tipografía que la web, en estilos en línea para clientes de correo. */
export const color = {
  bg: "#000000",
  surface: "#101011",
  line: "#2a2a2c",
  fg: "#ffffff",
  muted: "#aeaeb2",
  faint: "#929297",
  accent: "#c4000f",
  /** Gris del pie, igual al de la web. */
  footer: "#1c1c1e",
  /** Banda de la chapa. */
  plate: "#0a3a82",
};

export const font = "Questrial, 'Helvetica Neue', Helvetica, Arial, sans-serif";

export const text = {
  margin: "0 0 14px",
  fontFamily: font,
  fontSize: "16px",
  lineHeight: "24px",
  color: color.fg,
};

export const caps = {
  fontFamily: font,
  fontSize: "12px",
  lineHeight: "18px",
  letterSpacing: "1px",
  textTransform: "uppercase" as const,
  margin: 0,
};
