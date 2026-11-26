import { Button, Section, Text } from "react-email";
import { caps, color, font, text } from "./theme";

const cell = (backgroundColor: string) => ({ backgroundColor, padding: "10px 16px" });

/** Ficha estilo concesionaria: banda clara, cuerpo oscuro y barra negra con la patente en rojo. */
export function BikeCard({
  heading,
  rows,
  bike,
  plate,
}: {
  heading: string;
  rows: [label: string, value: string][];
  bike: string;
  plate: string;
}) {
  return (
    <table
      width="100%"
      cellPadding={0}
      cellSpacing={0}
      role="presentation"
      style={{ margin: "6px 0 22px", border: `1px solid ${color.line}` }}
    >
      <tbody>
        <tr>
          <td colSpan={2} bgcolor={color.strip} style={cell(color.strip)}>
            <Text style={{ ...caps, color: "#000000" }}>{heading}</Text>
          </td>
        </tr>
        {rows.map(([label, value]) => (
          <tr key={label}>
            <td bgcolor={color.surface} style={cell(color.surface)}>
              <Text style={{ ...caps, color: color.muted }}>{label}</Text>
            </td>
            <td align="right" bgcolor={color.surface} style={cell(color.surface)}>
              <Text style={{ ...text, margin: 0 }}>{value}</Text>
            </td>
          </tr>
        ))}
        <tr>
          <td bgcolor={color.bg} style={cell(color.bg)}>
            <Text style={{ ...caps, color: color.fg }}>{bike}</Text>
          </td>
          <td align="center" bgcolor={color.accent} width="130" style={cell(color.accent)}>
            <Text style={{ ...caps, color: color.fg }}>{plate}</Text>
          </td>
        </tr>
      </tbody>
    </table>
  );
}

export function Cta({
  href,
  children,
  secondary = false,
}: {
  href: string;
  children: string;
  secondary?: boolean;
}) {
  return (
    <Section style={{ textAlign: "center", padding: "0 0 12px" }}>
      <Button
        href={href}
        style={{
          display: "block",
          backgroundColor: secondary ? color.bg : color.accent,
          border: `1px solid ${secondary ? color.line : color.accent}`,
          borderRadius: "8px",
          padding: "15px 20px",
          color: color.fg,
          fontFamily: font,
          fontSize: "14px",
          letterSpacing: "1px",
          textTransform: "uppercase",
          textAlign: "center",
        }}
      >
        {children}
      </Button>
    </Section>
  );
}

export function Title({ children }: { children: string }) {
  return (
    <Text style={{ ...text, fontSize: "24px", lineHeight: "30px", textTransform: "uppercase" }}>
      {children}
    </Text>
  );
}
