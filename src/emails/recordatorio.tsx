import { Text } from "react-email";
import { BikeSummary, Cta, Title, WhatsAppCta } from "./blocks";
import { EmailLayout, type LayoutProps } from "./EmailLayout";
import { sample } from "./sample";
import { text } from "./theme";

export interface ReminderProps extends LayoutProps {
  kind: "recordatorio_14d" | "recordatorio_dia";
  name: string;
  bike: string;
  plate: string;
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
  const { kind, name, bike, plate, dueDate, lastService, lastKm, nextKm } = props;
  const soon = kind === "recordatorio_14d";
  const rows: [string, string][] = [["Fecha sugerida", dueDate]];
  if (lastService) rows.push(["Último service", lastService]);
  if (lastKm) rows.push(["Kilometraje", lastKm]);
  if (nextKm) rows.push(["O al llegar a", nextKm]);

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
      <BikeSummary heading="Próximo service" rows={rows} bike={bike} plate={plate} />
      <WhatsAppCta href={props.turnUrl} baseUrl={props.baseUrl}>
        Pedir turno por WhatsApp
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
