import { Button, Img, Section, Text } from "react-email";
import { caps, color, font, text } from "./theme";

const plateCell = {
  backgroundColor: "#ffffff",
  borderTop: `8px solid ${color.plate}`,
  borderRadius: "8px",
  padding: "4px 12px 6px",
  fontFamily: font,
  fontSize: "20px",
  lineHeight: "24px",
  letterSpacing: "2px",
  color: "#000000",
};

const line = { borderTop: `1px solid ${color.line}`, padding: "10px 0" };

/** La moto con su chapa, igual que en la web, y los datos en renglones: sin marcos. */
export function BikeSummary({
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
  const [top, ...rest] = plate.split(" ");
  return (
    <Section style={{ margin: "6px 0 22px" }}>
      <table width="100%" cellPadding={0} cellSpacing={0} role="presentation">
        <tbody>
          <tr>
            <td valign="middle" style={{ paddingBottom: "14px" }}>
              <Text style={{ ...caps, color: color.muted }}>{heading}</Text>
              <Text style={{ ...text, margin: "4px 0 0", fontSize: "20px" }}>{bike}</Text>
            </td>
            <td align="right" valign="middle" style={{ paddingBottom: "14px" }}>
              <table align="right" cellPadding={0} cellSpacing={0} role="presentation">
                <tbody>
                  <tr>
                    <td align="center" bgcolor="#ffffff" style={plateCell}>
                      {top}
                      <br />
                      {rest.join(" ")}
                    </td>
                  </tr>
                </tbody>
              </table>
            </td>
          </tr>
          {rows.map(([label, value]) => (
            <tr key={label}>
              <td style={line}>
                <Text style={{ ...caps, color: color.muted }}>{label}</Text>
              </td>
              <td align="right" style={line}>
                <Text style={{ ...text, margin: 0 }}>{value}</Text>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </Section>
  );
}

const button = (background: string, foreground: string) => ({
  display: "block",
  backgroundColor: background,
  borderRadius: "8px",
  padding: "15px 20px",
  color: foreground,
  fontFamily: font,
  fontSize: "14px",
  lineHeight: "20px",
  letterSpacing: "1px",
  textTransform: "uppercase" as const,
  textAlign: "center" as const,
});

const wrapper = { textAlign: "center" as const, padding: "0 0 12px" };

export function Cta({ href, children }: { href: string; children: string }) {
  return (
    <Section style={wrapper}>
      <Button href={href} style={button(color.accent, color.fg)}>
        {children}
      </Button>
    </Section>
  );
}

/** Como en la web: blanco sólido con el ícono verde. */
export function WhatsAppCta({
  href,
  baseUrl,
  children,
}: {
  href: string;
  baseUrl: string;
  children: string;
}) {
  return (
    <Section style={wrapper}>
      <Button href={href} style={button("#ffffff", "#000000")}>
        <Img
          src={`${baseUrl}/brand/email-whatsapp.png`}
          width="18"
          height="18"
          alt=""
          style={{ display: "inline-block", verticalAlign: "middle", margin: "0 8px 2px 0" }}
        />
        <span style={{ verticalAlign: "middle" }}>{children}</span>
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
