/** Datos públicos del taller. Un solo lugar para cambiarlos. */
export const SHOP = {
  name: "LP MOTOS",
  appName: "LP Motos",
  legalName: "Taller LP Motos",
  owner: "Luciano Paván",
  tagline: "Taller de motos y scooters",
  services: ["Servicio y reparación", "Inyección", "Electricidad"],
  address: {
    street: "Av. Iturraspe 954",
    locality: "Villa Lynch",
    region: "San Martín, Buenos Aires",
    full: "Av. Iturraspe 954, Villa Lynch, San Martín, Buenos Aires",
  },
  hours: "Lunes a viernes de 10 a 19 h",
  hoursShort: "Lun a vie 10 a 19 h",
  phoneDisplay: "11 6247-6073",
  whatsapp: "5491162476073",
  instagram: "https://www.instagram.com/tallerlpmotos/",
  mapsUrl:
    "https://www.google.com/maps/search/?api=1&query=Av.+Iturraspe+954%2C+Villa+Lynch%2C+San+Mart%C3%ADn%2C+Buenos+Aires",
  mapsEmbedUrl:
    "https://maps.google.com/maps?q=Av.%20Iturraspe%20954%2C%20Villa%20Lynch%2C%20San%20Mart%C3%ADn%2C%20Buenos%20Aires&z=16&hl=es&output=embed",
} as const;
