import { Button, Img, Section, Text } from "react-email";
import { brandName, isBrandSlug } from "@/lib/brands";
import { color, font, text } from "./theme";

export interface BikeInfo {
  /** Slug de la marca, para su logo. */
  brand: string;
  model: string;
  year: number | null;
  color: string | null;
  plate: string;
}

/** Igual que el encabezado de la moto en la web: modelo, datos con la patente y la marca. */
export function BikeSummary({ moto, baseUrl }: { moto: BikeInfo; baseUrl: string }) {
  const brand = isBrandSlug(moto.brand) ? moto.brand : "otra";
  const details = [brandName(moto.brand), moto.year, moto.color].filter(Boolean).join(" · ");
  return (
    <Section style={{ margin: "6px 0 22px" }}>
      <table width="100%" cellPadding={0} cellSpacing={0} role="presentation">
        <tbody>
          <tr>
            <td valign="middle" style={{ paddingBottom: "14px" }}>
              <Text style={{ ...text, margin: 0, fontSize: "22px", lineHeight: "28px" }}>
                {moto.model.toUpperCase()}
              </Text>
              <Text style={{ ...text, margin: "2px 0 0", color: color.muted }}>
                {details} · <span style={{ whiteSpace: "nowrap" }}>{moto.plate}</span>
              </Text>
            </td>
            <td align="right" valign="middle" width="96" style={{ paddingBottom: "14px" }}>
              {/* PNG con fondo negro: los clientes de correo no muestran SVG. */}
              <Img
                src={`${baseUrl}/brands/email/${brand}.png`}
                width="96"
                height="64"
                alt={brandName(moto.brand)}
                style={{ display: "block" }}
              />
            </td>
          </tr>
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
