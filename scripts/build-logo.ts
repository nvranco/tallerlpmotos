/**
 * Genera todos los assets de marca a partir de la imagen original de Luciano
 * (negro sobre blanco, 225x225). Correr con `pnpm assets:logo`.
 */
import { mkdir, readdir, writeFile } from "node:fs/promises";
import { promisify } from "node:util";
import potrace from "potrace";
import sharp from "sharp";
import { WHATSAPP_PATH } from "../src/components/brand/whatsapp-path";

const SOURCE = "assets/brand/lp-original.png";
/** Recorte del dibujo de la moto (deja afuera el texto "LPMOTOS" de la esquina). */
const BIKE_CROP = { left: 20, top: 52, width: 182, height: 102 };
const SCALE = 12;

async function main() {
  await mkdir("public/brand", { recursive: true });
  await mkdir("src/components/brand", { recursive: true });

  const bitmap = await sharp(SOURCE)
    .extract(BIKE_CROP)
    .greyscale()
    .resize(BIKE_CROP.width * SCALE, BIKE_CROP.height * SCALE, { kernel: "lanczos3" })
    .blur(2.2)
    .png()
    .toBuffer();

  const trace = promisify(
    (input: Buffer, options: potrace.PotraceOptions, cb: (e: Error | null, svg?: string) => void) =>
      potrace.trace(input, options, cb),
  );
  const svg = (await trace(bitmap, {
    threshold: 140,
    turdSize: 40,
    optTolerance: 0.35,
    alphaMax: 1,
  })) as string;
  const path = svg.match(/ d="([^"]+)"/)?.[1];
  if (!path) throw new Error("potrace no devolvió ningún trazo");

  const width = BIKE_CROP.width * SCALE;
  const height = BIKE_CROP.height * SCALE;
  const markup = (fill: string) =>
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${width} ${height}"><path fill="${fill}" fill-rule="evenodd" d="${path}"/></svg>`;

  await writeFile("public/brand/lp-moto.svg", `${markup("#ffffff")}\n`);
  await writeFile(
    "src/components/brand/logo-path.ts",
    [
      "// Generado por scripts/build-logo.ts. No editar a mano.",
      `export const LOGO_VIEWBOX = "0 0 ${width} ${height}";`,
      `export const LOGO_RATIO = ${(width / height).toFixed(4)};`,
      "export const LOGO_PATH =",
      `  "${path}";`,
      "",
    ].join("\n"),
  );

  const whiteBike = (w: number) =>
    sharp(Buffer.from(markup("#ffffff")), { density: 144 })
      .resize({ width: w })
      .png()
      .toBuffer();

  /** Lienzo liso (negro por defecto) con la moto blanca centrada: favicon, íconos, OG y mails. */
  async function onSolid(file: string, w: number, h: number, bikeWidth: number, bg = "#000000") {
    await sharp({ create: { width: w, height: h, channels: 3, background: bg } })
      .composite([{ input: await whiteBike(bikeWidth), gravity: "centre" }])
      .png()
      .toFile(file);
  }

  await onSolid("src/app/icon.png", 256, 256, 236);
  await onSolid("src/app/apple-icon.png", 180, 180, 156);
  await onSolid("public/brand/icon-192.png", 192, 192, 168);
  await onSolid("public/brand/icon-512.png", 512, 512, 448);
  // Maskable: el dibujo queda dentro del círculo seguro (80%).
  await onSolid("public/brand/icon-maskable-512.png", 512, 512, 340);
  await onSolid("public/brand/email-logo.png", 480, 280, 440);
  await onSolid("src/app/opengraph-image.png", 1200, 630, 820);
  await onSolid("public/brand/email-logo-footer.png", 168, 98, 168, "#1c1c1e");

  // Los clientes de correo no muestran SVG: el ícono de WhatsApp va como imagen.
  const whatsapp = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" width="72" height="72"><path fill="#1da851" d="${WHATSAPP_PATH}"/></svg>`;
  await sharp(Buffer.from(whatsapp)).png().toFile("public/brand/email-whatsapp.png");

  // Logos de marcas para los mails (3x), alineados a la derecha sobre negro.
  await mkdir("public/brands/email", { recursive: true });
  for (const file of (await readdir("public/brands")).filter((f) => f.endsWith(".svg"))) {
    const icon = await sharp(`public/brands/${file}`, { density: 288 })
      .resize({ width: 288, height: 192, fit: "inside" })
      .png()
      .toBuffer();
    await sharp({ create: { width: 288, height: 192, channels: 3, background: "#000000" } })
      .composite([{ input: icon, gravity: "east" }])
      .png()
      .toFile(`public/brands/email/${file.replace(".svg", ".png")}`);
  }

  console.log("Assets de marca generados.");
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
