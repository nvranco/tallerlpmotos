import type { Metadata, Viewport } from "next";
import { Questrial } from "next/font/google";
import type { ReactNode } from "react";
import { ServiceWorker } from "@/components/pwa/service-worker";
import { SHOP } from "@/lib/shop";
import "./globals.css";

const questrial = Questrial({
  weight: "400",
  subsets: ["latin", "latin-ext"],
  display: "swap",
  variable: "--font-questrial",
});

const description =
  "Taller de motos y scooters en Villa Lynch, San Martín. Servicio y reparación, inyección y electricidad. Consultá el historial de tu moto con la patente.";

export function generateMetadata(): Metadata {
  return {
    metadataBase: new URL(process.env.PUBLIC_URL || "http://localhost:3000"),
    title: { default: `${SHOP.name} · ${SHOP.tagline}`, template: `%s · ${SHOP.name}` },
    description,
    applicationName: SHOP.appName,
    manifest: "/site.webmanifest",
    appleWebApp: { capable: true, title: SHOP.appName, statusBarStyle: "black" },
    formatDetection: { telephone: false },
    openGraph: { type: "website", locale: "es_AR", siteName: SHOP.name, description },
  };
}

export const viewport: Viewport = {
  themeColor: "#000000",
  colorScheme: "dark",
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="es-AR" className={questrial.variable}>
      <body className="flex flex-col">
        {children}
        <ServiceWorker />
      </body>
    </html>
  );
}
