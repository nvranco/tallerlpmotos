export type Ink = "alpha" | "dark" | "light";
export type Source =
  | { si: string }
  | { file: string; ink?: Ink; keepTop?: number }
  | { wordmark: true };

/** Orden: aproximadamente por presencia en el mercado argentino. */
export const BRAND_SOURCES: [slug: string, name: string, source: Source][] = [
  ["honda", "Honda", { si: "honda" }],
  ["yamaha", "Yamaha", { si: "yamahamotorcorporation" }],
  ["motomel", "Motomel", { file: "motomel.png", ink: "alpha" }],
  ["gilera", "Gilera", { file: "gilera.svg" }],
  ["corven", "Corven", { file: "corven.png", ink: "alpha" }],
  ["zanella", "Zanella", { file: "zanella.svg", ink: "alpha" }],
  ["bajaj", "Bajaj", { file: "bajaj.svg" }],
  ["keller", "Keller", { wordmark: true }],
  ["mondial", "Mondial", { file: "mondial.svg", ink: "alpha" }],
  ["guerrero", "Guerrero", { wordmark: true }],
  ["brava", "Brava", { wordmark: true }],
  ["benelli", "Benelli", { file: "benelli.svg" }],
  ["suzuki", "Suzuki", { si: "suzuki" }],
  ["kawasaki", "Kawasaki", { file: "kawasaki.svg" }],
  ["ktm", "KTM", { si: "ktm" }],
  ["bmw", "BMW", { si: "bmw" }],
  ["royalenfield", "Royal Enfield", { file: "royalenfield.svg" }],
  ["tvs", "TVS", { file: "tvs.svg" }],
  ["hero", "Hero", { file: "hero.svg" }],
  ["kymco", "Kymco", { file: "kymco.svg", keepTop: 0.62 }],
  ["sym", "SYM", { file: "sym.svg" }],
  ["voge", "Voge", { file: "voge.png", ink: "alpha" }],
  ["cfmoto", "CFMoto", { file: "cfmoto.svg" }],
  ["beta", "Beta", { file: "beta.svg" }],
  ["siambretta", "Siambretta", { wordmark: true }],
  ["jawa", "Jawa", { wordmark: true }],
  ["zontes", "Zontes", { wordmark: true }],
  ["qjmotor", "QJ Motor", { wordmark: true }],
  ["ducati", "Ducati", { si: "ducati" }],
  ["triumph", "Triumph", { file: "triumph.svg" }],
  ["harleydavidson", "Harley-Davidson", { file: "harley.svg" }],
  ["husqvarna", "Husqvarna", { si: "husqvarna" }],
  ["gasgas", "GasGas", { wordmark: true }],
  ["aprilia", "Aprilia", { file: "aprilia.svg", ink: "light" }],
  ["vespa", "Vespa", { si: "vespa" }],
  ["piaggio", "Piaggio", { si: "piaggiogroup" }],
  ["motoguzzi", "Moto Guzzi", { wordmark: true }],
  ["mvagusta", "MV Agusta", { file: "mvagusta.svg" }],
  ["indian", "Indian", { wordmark: true }],
  ["otra", "Otra", { wordmark: true }],
];
