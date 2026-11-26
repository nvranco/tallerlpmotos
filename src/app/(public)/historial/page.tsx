import type { Metadata } from "next";
import { Footer } from "@/components/public/footer";
import { PublicHeader } from "@/components/public/header";
import { PlateSearch } from "@/components/public/plate-search";

export const metadata: Metadata = {
  title: "Historial de tu moto",
  description: "Consultá los trabajos de tu moto con la patente.",
};

export default function History() {
  return (
    <>
      <PublicHeader />
      <main className="mx-auto w-full max-w-sm px-4 py-12">
        <h1 className="sr-only">Historial de tu moto</h1>
        <PlateSearch />
      </main>
      <Footer />
    </>
  );
}
