// Generado por scripts/build-brand-icons.ts. No editar a mano.
export const BRANDS = [
  { slug: "honda", name: "Honda" },
  { slug: "yamaha", name: "Yamaha" },
  { slug: "motomel", name: "Motomel" },
  { slug: "gilera", name: "Gilera" },
  { slug: "corven", name: "Corven" },
  { slug: "zanella", name: "Zanella" },
  { slug: "bajaj", name: "Bajaj" },
  { slug: "keller", name: "Keller" },
  { slug: "mondial", name: "Mondial" },
  { slug: "guerrero", name: "Guerrero" },
  { slug: "brava", name: "Brava" },
  { slug: "benelli", name: "Benelli" },
  { slug: "suzuki", name: "Suzuki" },
  { slug: "kawasaki", name: "Kawasaki" },
  { slug: "ktm", name: "KTM" },
  { slug: "bmw", name: "BMW" },
  { slug: "royalenfield", name: "Royal Enfield" },
  { slug: "tvs", name: "TVS" },
  { slug: "hero", name: "Hero" },
  { slug: "kymco", name: "Kymco" },
  { slug: "sym", name: "SYM" },
  { slug: "voge", name: "Voge" },
  { slug: "cfmoto", name: "CFMoto" },
  { slug: "beta", name: "Beta" },
  { slug: "siambretta", name: "Siambretta" },
  { slug: "jawa", name: "Jawa" },
  { slug: "zontes", name: "Zontes" },
  { slug: "qjmotor", name: "QJ Motor" },
  { slug: "ducati", name: "Ducati" },
  { slug: "triumph", name: "Triumph" },
  { slug: "harleydavidson", name: "Harley-Davidson" },
  { slug: "husqvarna", name: "Husqvarna" },
  { slug: "gasgas", name: "GasGas" },
  { slug: "aprilia", name: "Aprilia" },
  { slug: "vespa", name: "Vespa" },
  { slug: "piaggio", name: "Piaggio" },
  { slug: "motoguzzi", name: "Moto Guzzi" },
  { slug: "mvagusta", name: "MV Agusta" },
  { slug: "indian", name: "Indian" },
  { slug: "otra", name: "Otra" },
] as const;

export type BrandSlug = (typeof BRANDS)[number]["slug"];

export const isBrandSlug = (value: string): value is BrandSlug =>
  BRANDS.some((brand) => brand.slug === value);

export const brandName = (slug: string) =>
  BRANDS.find((brand) => brand.slug === slug)?.name ?? slug;

export const brandIcon = (slug: string) => `/brands/${isBrandSlug(slug) ? slug : "otra"}.svg`;
