import { Text } from "react-email";
import { Cta, Title, WhatsAppCta } from "./blocks";
import { EmailLayout, type LayoutProps } from "./EmailLayout";
import { sample } from "./sample";
import { text } from "./theme";

/** Plantilla lista para novedades; el envío masivo queda fuera del MVP. */
export interface NewsProps extends LayoutProps {
  title: string;
  paragraphs: string[];
  cta?: { label: string; href: string };
}

export default function News({ title, paragraphs, cta, ...layout }: NewsProps) {
  return (
    <EmailLayout {...layout} preview={title}>
      <Title>{title}</Title>
      {paragraphs.map((paragraph) => (
        <Text key={paragraph} style={text}>
          {paragraph}
        </Text>
      ))}
      {cta?.href.startsWith("https://wa.me/") ? (
        <WhatsAppCta href={cta.href} baseUrl={layout.baseUrl}>
          {cta.label}
        </WhatsAppCta>
      ) : (
        cta && <Cta href={cta.href}>{cta.label}</Cta>
      )}
    </EmailLayout>
  );
}

News.PreviewProps = {
  baseUrl: sample.baseUrl,
  unsubscribeUrl: sample.unsubscribeUrl,
  title: "Horario de fin de año",
  paragraphs: [
    "Durante las fiestas el taller va a tener horario especial.",
    "Si necesitás dejar tu moto antes, escribinos y te reservamos lugar.",
  ],
  cta: { label: "Escribinos", href: "https://wa.me/5491162476073" },
} satisfies NewsProps;
