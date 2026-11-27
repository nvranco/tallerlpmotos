import { Text } from "react-email";
import { type BikeInfo, BikeSummary, Cta, Title, WhatsAppCta } from "./blocks";
import { EmailLayout, type LayoutProps } from "./EmailLayout";
import { sample } from "./sample";
import { text } from "./theme";

export interface ReminderProps extends LayoutProps {
  kind: "recordatorio_14d" | "recordatorio_dia";
  name: string;
  bike: string;
  moto: BikeInfo;
  historyUrl: string;
  turnUrl: string;
  dueDate: string;
  lastService: string | null;
  lastKm: string | null;
  nextKm: string | null;
}

export const reminderSubject = (kind: ReminderProps["kind"], bike: string) =>
  kind === "recordatorio_14d"
    ? `Se acerca el service de tu ${bike}`
    : `Hoy toca el service de tu ${bike}`;

export default function Reminder(props: ReminderProps) {
  const { kind, name, bike, moto, dueDate, lastService, lastKm, nextKm } = props;
  const soon = kind === "recordatorio_14d";
  // Los datos del último service, en una frase; cada parte aparece solo si está cargada.
  const history = [
    lastService && `El último fue el ${lastService}${lastKm ? `, con ${lastKm}` : ""}.`,
    // El día del vencimiento ya no hay nada que adelantar.
    soon && nextKm && `Si llegás antes a los ${nextKm}, conviene adelantarlo.`,
  ]
    .filter(Boolean)
    .join(" ");

  return (
    <EmailLayout {...props} preview={`${reminderSubject(kind, bike)}: ${dueDate}`}>
      <Title>{soon ? "Se acerca el service" : "Toca el service"}</Title>
      <Text style={text}>
        Hola {name}.{" "}
        {soon
          ? `El ${dueDate} se cumple un año del último service de tu moto.`
          : `Tu moto ya está en fecha de service (${dueDate}).`}{" "}
        Escribinos y coordinamos un turno.
      </Text>
      {history && <Text style={text}>{history}</Text>}
      <BikeSummary moto={moto} baseUrl={props.baseUrl} />
      <WhatsAppCta href={props.turnUrl} baseUrl={props.baseUrl}>
        WhatsApp
      </WhatsAppCta>
      <Cta href={props.historyUrl}>Mi moto</Cta>
    </EmailLayout>
  );
}

Reminder.PreviewProps = {
  ...sample,
  kind: "recordatorio_14d",
  turnUrl: "https://wa.me/5491162476073",
  dueDate: "10/12/2026",
  lastService: "10/12/2025",
  lastKm: "8.450 km",
  nextKm: "12.000 km",
} satisfies ReminderProps;
