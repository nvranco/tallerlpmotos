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
const footerCell = { backgroundColor: color.footer, padding: "16px 8px" };

export function EmailLayout({
  baseUrl,
  unsubscribeUrl,
  preview,
  children,
}: LayoutProps & { preview: string; children: ReactNode }) {
  const links: [label: string, href: string][] = [
    ["Privacidad", `${baseUrl}/privacidad`],
    ["Instagram", SHOP.instagram],
    ["WhatsApp", `https://wa.me/${SHOP.whatsapp}`],
    ["Darme de baja", unsubscribeUrl],
  ];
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
                  <Section style={{ textAlign: "center", padding: "28px 0 22px" }}>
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
                    <Text style={{ ...caps, color: color.muted, letterSpacing: "2px" }}>
                      Servicio y reparación
                    </Text>
                  </Section>
                  <Section style={{ padding: "8px 0" }}>{children}</Section>
                  <Section style={{ padding: "14px 0", textAlign: "center" }}>
                    <Text style={footerText}>
                      <Link href={SHOP.mapsUrl} style={footerLink}>
                        {SHOP.address.street}, {SHOP.address.locality}
                      </Link>
                    </Text>
                    <Text style={footerText}>{SHOP.hours}</Text>
                  </Section>
                  {/* Mismo pie que la web: gris, en dos columnas. */}
                  <table
                    width="100%"
                    cellPadding={0}
                    cellSpacing={0}
                    role="presentation"
                    style={{ marginBottom: "24px" }}
                  >
                    <tbody>
                      <tr>
                        <td align="center" width="50%" bgcolor={color.footer} style={footerCell}>
                          <Img
                            src={`${baseUrl}/brand/email-logo-footer.png`}
                            width="56"
                            height="33"
                            alt=""
                            style={{ margin: "0 auto", display: "block" }}
                          />
                          <Text style={{ ...caps, color: color.muted, marginTop: "4px" }}>
                            {SHOP.name}
                          </Text>
                        </td>
                        <td align="center" width="50%" bgcolor={color.footer} style={footerCell}>
                          {links.map(([label, href]) => (
                            <Text key={label} style={{ ...footerText, margin: "3px 0" }}>
                              <Link href={href} style={footerLink}>
                                {label}
                              </Link>
                            </Text>
                          ))}
                        </td>
                      </tr>
                    </tbody>
                  </table>
                </Container>
              </td>
            </tr>
          </tbody>
        </table>
      </Body>
    </Html>
  );
}
