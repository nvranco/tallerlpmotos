/**
 * Arma el set uniforme de íconos de marcas: monocromo blanco, mismo lienzo 3:2 y mismo
 * margen óptico. Fuentes: Simple Icons, logos en assets/brands-raw/ (Wikimedia Commons y
 * sitios oficiales) y, si no hay logo usable, wordmark en la tipografía del sitio.
 * Cada fuente se rasteriza y se vuelve a vectorizar: el resultado es un único <path>.
 */
import { mkdir, readFile, writeFile } from "node:fs/promises";
import { promisify } from "node:util";
import opentype from "opentype.js";
import potrace from "potrace";
import sharp from "sharp";
import * as simpleIcons from "simple-icons";
import { BRAND_SOURCES, type Ink } from "./brand-list";

const W = 240;
const H = 160;
const MAX_W = 212;
const MAX_H = 112;

const svgDoc = (body: string) =>
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}">${body}</svg>\n`;

function place(width: number, height: number, maxH = MAX_H) {
  const scale = Math.min(MAX_W / width, maxH / height);
  return { scale, x: (W - width * scale) / 2, y: (H - height * scale) / 2 };
}

const trace = promisify(
  (input: Buffer, options: potrace.PotraceOptions, cb: (e: Error | null, svg?: string) => void) =>
    potrace.trace(input, options, cb),
);

async function vectorize(raster: Buffer, ink: Ink, keepTop = 1): Promise<string> {
  const { data, info } = await sharp(raster, { density: 600 })
    .resize({ width: 1400, height: 1000, fit: "inside" })
    .ensureAlpha()
    .raw()
    .toBuffer({ resolveWithObject: true });

  const mask = Buffer.alloc(info.width * info.height, 255);
  for (let i = 0; i < mask.length; i++) {
    const [r = 0, g = 0, b = 0, a = 0] = data.subarray(i * 4, i * 4 + 4);
    const luminance = 0.2126 * r + 0.7152 * g + 0.0722 * b;
    const inked = ink === "alpha" || (ink === "light" ? luminance >= 232 : luminance < 232);
    // keepTop recorta bajadas ilegibles en chico (ej. la razón social debajo del logo).
    if (a > 110 && inked && Math.floor(i / info.width) < info.height * keepTop) mask[i] = 0;
  }

  const trimmed = await sharp(mask, {
    raw: { width: info.width, height: info.height, channels: 1 },
  })
    .trim({ background: "#ffffff", threshold: 10 })
    .png()
    .toBuffer({ resolveWithObject: true });

  const svg = (await trace(trimmed.data, { turdSize: 8, optTolerance: 0.3 })) as string;
  const d = svg.match(/ d="([^"]+)"/)?.[1];
  if (!d) throw new Error("sin trazo");
  const { scale, x, y } = place(trimmed.info.width, trimmed.info.height);
  return svgDoc(
    `<path fill="#fff" fill-rule="evenodd" transform="translate(${x.toFixed(2)} ${y.toFixed(2)}) scale(${scale.toFixed(5)})" d="${d}"/>`,
  );
}

/** toPathData de opentype.js 2.0 devuelve NaN con floats en notación exponencial. */
function pathData(path: opentype.Path): string {
  return path.commands
    .map((command) => {
      const { type, ...points } = command as { type: string } & Record<string, number>;
      const order = ["x1", "y1", "x2", "y2", "x", "y"];
      const values = order.flatMap((k) => (points[k] === undefined ? [] : [points[k].toFixed(2)]));
      return `${type}${values.join(" ")}`;
    })
    .join("");
}

function wordmark(font: opentype.Font, name: string): string {
  // Glifo por glifo: font.getPath de opentype.js 2.0 devuelve NaN en algunos pares.
  const path = new opentype.Path();
  let cursor = 0;
  for (const char of name.toUpperCase()) {
    const glyph = font.charToGlyph(char);
    path.extend(glyph.getPath(cursor, 0, 100));
    cursor += ((glyph.advanceWidth ?? 0) / font.unitsPerEm) * 100 + 6;
  }
  const box = path.getBoundingBox();
  const { scale, x, y } = place(box.x2 - box.x1, box.y2 - box.y1, 40);
  const tx = x - box.x1 * scale;
  const ty = y - box.y1 * scale;
  // Un trazo fino le da al wordmark el mismo peso visual que los logos.
  return svgDoc(
    `<path fill="#fff" stroke="#fff" stroke-width="3" stroke-linejoin="round" transform="translate(${tx.toFixed(2)} ${ty.toFixed(2)}) scale(${scale.toFixed(5)})" d="${pathData(path)}"/>`,
  );
}

/** Hoja de contacto para revisar los íconos a ojo. */
async function contactSheet(file: string) {
  const cols = 5;
  const tiles = await Promise.all(
    BRAND_SOURCES.map(async ([slug], i) => ({
      input: await sharp(`public/brands/${slug}.svg`).resize(W, H).png().toBuffer(),
      left: (i % cols) * (W + 6),
      top: Math.floor(i / cols) * (H + 6),
    })),
  );
  const height = Math.ceil(BRAND_SOURCES.length / cols) * (H + 6);
  await sharp({
    create: { width: cols * (W + 6), height, channels: 3, background: "#3a0a0a" },
  })
    .composite(tiles)
    .png()
    .toFile(file);
}

const registry = () =>
  [
    "// Generado por scripts/build-brand-icons.ts. No editar a mano.",
    "export const BRANDS = [",
    ...BRAND_SOURCES.map(([slug, name]) => `  { slug: "${slug}", name: "${name}" },`),
    "] as const;",
    "",
    'export type BrandSlug = (typeof BRANDS)[number]["slug"];',
    "",
    "export const isBrandSlug = (value: string): value is BrandSlug =>",
    "  BRANDS.some((brand) => brand.slug === value);",
    "",
    "export const brandName = (slug: string) =>",
    "  BRANDS.find((brand) => brand.slug === slug)?.name ?? slug;",
    "",
    'export const brandIcon = (slug: string) => `/brands/${isBrandSlug(slug) ? slug : "otra"}.svg`;',
    "",
  ].join("\n");

async function main() {
  await mkdir("public/brands", { recursive: true });
  const bytes = await readFile("assets/fonts/Questrial-Regular.ttf");
  const font = opentype.parse(new Uint8Array(bytes).buffer);
  const icons = Object.values(simpleIcons) as { slug: string; path: string }[];
  const summary: string[] = [];

  for (const [slug, name, source] of BRAND_SOURCES) {
    let svg: string;
    let kind = "wordmark";
    if ("si" in source) {
      const icon = icons.find((i) => i.slug === source.si);
      if (!icon) throw new Error(`Simple Icons no tiene ${source.si}`);
      const raw = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" width="240" height="240"><path d="${icon.path}"/></svg>`;
      svg = await vectorize(Buffer.from(raw), "alpha");
      kind = "simple-icons";
    } else if ("file" in source) {
      try {
        const file = await readFile(`assets/brands-raw/${source.file}`);
        svg = await vectorize(file, source.ink ?? "dark", source.keepTop);
        kind = "archivo";
      } catch (error) {
        console.warn(`${slug}: ${(error as Error).message} → wordmark`);
        svg = wordmark(font, name);
      }
    } else {
      svg = wordmark(font, name);
    }
    await writeFile(`public/brands/${slug}.svg`, svg);
    summary.push(`${slug}:${kind}`);
  }

  await writeFile("src/lib/brands.ts", registry());
  if (process.argv[2]) await contactSheet(process.argv[2]);
  console.log(summary.join("  "));
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
