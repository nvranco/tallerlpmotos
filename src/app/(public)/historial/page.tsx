import type { Metadata } from "next";
import { Footer } from "@/components/public/footer";
import { PublicHeader } from "@/components/public/header";
import { PlateSearch } from "@/components/public/plate-search";
import { StepScreen } from "@/components/public/step-screen";

export const metadata: Metadata = {
  title: "Historial de tu moto",
  description: "Consultá los trabajos de tu moto con la patente.",
};

export default function History() {
  return (
    <>
      <PublicHeader />
      <StepScreen
        current={1}
        title="¿Cuál es tu patente?"
        subtitle="Indicá la patente de tu moto para ver su historial."
      >
        <PlateSearch />
      </StepScreen>
      <Footer />
    </>
  );
}
