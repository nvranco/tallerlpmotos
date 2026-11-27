import { Text } from "react-email";
import { type BikeInfo, BikeSummary, Cta, Title } from "./blocks";
import { EmailLayout, type LayoutProps } from "./EmailLayout";
import { sample } from "./sample";
import { color, text } from "./theme";

export interface WelcomeProps extends LayoutProps {
  name: string;
  bike: string;
  moto: BikeInfo;
  historyUrl: string;
}

export default function Welcome({ name, bike, moto, historyUrl, ...layout }: WelcomeProps) {
  return (
    <EmailLayout {...layout} preview={`Ya podés ver el historial de tu ${bike}`}>
      <Title>{`Hola ${name}`}</Title>
      <Text style={text}>
        Cargamos tu moto en LP Motos. Desde ahora podés ver cada trabajo que le hacemos, con fotos y
        comentarios.
      </Text>
      <BikeSummary moto={moto} baseUrl={layout.baseUrl} />
      <Cta href={historyUrl}>Mi moto</Cta>
      <Text style={{ ...text, fontSize: "14px", lineHeight: "21px", color: color.muted }}>
        Para que tus datos no queden públicos, la web te va a pedir el mail donde recibiste este
        mensaje. También te vamos a avisar cuando toque el próximo service.
      </Text>
    </EmailLayout>
  );
}

Welcome.PreviewProps = sample satisfies WelcomeProps;
