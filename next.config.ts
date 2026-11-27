import type { NextConfig } from "next";

const securityHeaders = [
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "X-Frame-Options", value: "DENY" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  { key: "Permissions-Policy", value: "geolocation=(), microphone=()" },
];

const nextConfig: NextConfig = {
  poweredByHeader: false,
  // Sin el globo de Next en desarrollo: tapa la interfaz al revisarla.
  devIndicators: false,
  typedRoutes: false,
  serverExternalPackages: ["@react-pdf/renderer", "sharp"],
  experimental: {
    serverActions: {
      // Las fotos se comprimen en el celular antes de subir; este margen cubre varias juntas.
      bodySizeLimit: "12mb",
    },
  },
  async headers() {
    return [{ source: "/(.*)", headers: securityHeaders }];
  },
};

export default nextConfig;
