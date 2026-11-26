import type { ReactNode } from "react";
import { Body, Container, Font, Head, Html, Img, Link, Preview, Section, Text } from "react-email";
import { SHOP } from "@/lib/shop";
import { caps, color, font, text } from "./theme";

export interface LayoutProps {
  /** Dirección pública del sitio (para imágenes y links). */
  baseUrl: string;
  unsubscribeUrl: string;
}

const footerText = {
  ...text,
  margin: "0 0 6px",
  fontSize: "13px",
  lineHeight: "20px",
  color: color.faint,
};
const footerLink = { color: color.muted, textDecoration: "underline" };

export function EmailLayout({
  baseUrl,
  unsubscribeUrl,
  preview,
  children,
}: LayoutProps & { preview: string; children: ReactNode }) {
  return (
    <Html lang="es-AR">
      <Head>
        <meta name="color-scheme" content="dark" />
        <meta name="supported-color-schemes" content="dark" />
        <Font
          fontFamily="Questrial"
          fallbackFontFamily={["Helvetica", "Arial", "sans-serif"]}
          webFont={{
            url: "https://fonts.gstatic.com/s/questrial/v19/QdVUSTchPBm7nuUeVf70viFl.woff2",
            format: "woff2",
          }}
          fontWeight={400}
          fontStyle="normal"
        />
      </Head>
      <Preview>{preview}</Preview>
      <Body style={{ margin: 0, padding: 0, backgroundColor: color.bg, fontFamily: font }}>
        <table width="100%" cellPadding={0} cellSpacing={0} role="presentation">
          <tbody>
            <tr>
              <td align="center" bgcolor={color.bg} style={{ backgroundColor: color.bg }}>
                <Container style={{ maxWidth: "600px", width: "100%", padding: "0 16px" }}>
                  <Section style={{ textAlign: "center", padding: "28px 0 18px" }}>
                    {/* El logo trae el fondo negro "horneado": resiste la inversión de colores. */}
                    <Img
                      src={`${baseUrl}/brand/email-logo.png`}
                      width="220"
                      height="128"
                      alt="LP Motos"
                      style={{ margin: "0 auto", display: "block" }}
                    />
                    <Text
                      style={{
                        ...text,
                        ...caps,
                        margin: "6px 0 0",
                        fontSize: "28px",
                        lineHeight: "34px",
                        letterSpacing: "2px",
                      }}
                    >
                      {SHOP.name}
                    </Text>
                  </Section>
                  <Section
                    style={{
                      height: "4px",
                      lineHeight: "4px",
                      fontSize: "4px",
                      backgroundColor: color.accent,
                    }}
                  >
                    &nbsp;
                  </Section>
                  <Section style={{ padding: "26px 0 8px" }}>{children}</Section>
                  <Section
                    style={{
                      borderTop: `1px solid ${color.line}`,
                      padding: "20px 0 32px",
                      textAlign: "center",
                    }}
                  >
                    <Text style={footerText}>
                      <Link href={SHOP.mapsUrl} style={footerLink}>
                        {SHOP.address.street}, {SHOP.address.locality}
                      </Link>
                    </Text>
                    <Text style={footerText}>{SHOP.hours}</Text>
                    <Text style={footerText}>
                      <Link href={`https://wa.me/${SHOP.whatsapp}`} style={footerLink}>
                        WhatsApp {SHOP.phoneDisplay}
                      </Link>
                    </Text>
                    <Text style={{ ...footerText, marginTop: "14px" }}>
                      <Link href={`${baseUrl}/privacidad`} style={footerLink}>
                        Privacidad
                      </Link>
                      {"  ·  "}
                      <Link href={unsubscribeUrl} style={footerLink}>
                        Darme de baja
                      </Link>
                    </Text>
                  </Section>
                </Container>
              </td>
            </tr>
          </tbody>
        </table>
      </Body>
    </Html>
  );
}
