import { Text } from "react-email";
import { BikeCard, Cta, Title } from "./blocks";
import { EmailLayout, type LayoutProps } from "./EmailLayout";
import { sample } from "./sample";
import { color, text } from "./theme";

export interface WelcomeProps extends LayoutProps {
  name: string;
  bike: string;
  plate: string;
  historyUrl: string;
}

export default function Welcome({ name, bike, plate, historyUrl, ...layout }: WelcomeProps) {
  return (
    <EmailLayout {...layout} preview={`Ya podés ver el historial de tu ${bike}`}>
      <Title>{`Hola ${name}`}</Title>
      <Text style={text}>
        Cargamos tu moto en LP Motos. Desde ahora podés ver cada trabajo que le hacemos, con fotos y
        comentarios.
      </Text>
      <BikeCard
        heading="Tu moto"
        rows={[["Entrás con", "Patente y mail"]]}
        bike={bike}
        plate={plate}
      />
      <Cta href={historyUrl}>Ver historial</Cta>
      <Text style={{ ...text, fontSize: "14px", lineHeight: "21px", color: color.muted }}>
        Para que tus datos no queden públicos, la web te va a pedir el mail donde recibiste este
        mensaje. También te vamos a avisar cuando toque el próximo service.
      </Text>
    </EmailLayout>
  );
}

Welcome.PreviewProps = sample satisfies WelcomeProps;
