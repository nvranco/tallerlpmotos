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
  /** Ficha del taller en Google Maps. */
  mapsUrl: "https://maps.app.goo.gl/bjEm3ZxQZWZdFNtF6",
  location: { lat: -34.5888805, lng: -58.5320946 },
  /** Referencia conocida cerca del taller, para ubicarse en el mapa. */
  landmark: {
    name: "Av. San Martín y Gral. Paz",
    location: { lat: -34.5895765, lng: -58.5182988 },
  },
} as const;
