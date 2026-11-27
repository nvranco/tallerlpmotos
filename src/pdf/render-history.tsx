import "server-only";
import { readFile } from "node:fs/promises";
import path from "node:path";
import { Font, renderToBuffer } from "@react-pdf/renderer";
import QRCode from "qrcode";
import sharp from "sharp";
import type { Job, JobNote, JobPhoto, Motorcycle } from "@/db/schema";
import { brandName, isBrandSlug } from "@/lib/brands";
import { todayIso } from "@/lib/dates";
import { pickCover } from "@/lib/photos";
import { formatPlate } from "@/lib/plate";
import { aboutNextService } from "@/lib/report";
import { SHOP } from "@/lib/shop";
import { readBytes } from "@/lib/storage";
import { whatsappUrl } from "@/lib/whatsapp";
import { HistoryDocument, type PdfImage } from "./HistoryDocument";
import { ink } from "./styles";

const PHOTOS_PER_ENTRY = 5;
const file = (...parts: string[]) => path.join(/* turbopackIgnore: true */ process.cwd(), ...parts);

Font.register({ family: "Questrial", src: file("assets", "fonts", "Questrial-Regular.ttf") });
// Sin cortar palabras con guiones.
Font.registerHyphenationCallback((word) => [word]);

/** Las fotos se guardan en WebP, que el PDF no admite: van recortadas y en JPG. */
async function photo(source: JobPhoto, width: number, height: number): Promise<PdfImage> {
  const data = await sharp(await readBytes(source.storageKey))
    .resize(width, height, { fit: "cover", position: "attention" })
    .jpeg({ quality: 82 })
    .toBuffer();
  return { data, format: "jpg" };
}

/** El logo de la marca es blanco en la web: para el papel se usa su silueta en negro. */
async function makeLogo(brand: string): Promise<PdfImage> {
  const slug = isBrandSlug(brand) ? brand : "otra";
  const { data, info } = await sharp(await readFile(file("public", "brands", `${slug}.svg`)), {
    density: 288,
  })
    .resize({ width: 480, height: 320, fit: "inside" })
    .ensureAlpha()
    .raw()
    .toBuffer({ resolveWithObject: true });
  const channels = [1, 3, 5].map((i) => Number.parseInt(ink.slice(i, i + 2), 16));
  for (let i = 0; i < data.length; i += info.channels) data.set(channels, i);
  const png = await sharp(data, { raw: info }).png().toBuffer();
  return { data: png, format: "png" };
}

const qr = (url: string) =>
  QRCode.toDataURL(url, { margin: 0, width: 300, color: { dark: ink, light: "#ffffff" } });

export type HistoryJob = Job & { notes: JobNote[]; photos: JobPhoto[] };

/** `jobs` llega ya filtrado (solo finalizados) y del más nuevo al más viejo. */
export async function renderHistory(moto: Motorcycle, jobs: HistoryJob[], intake: JobPhoto[]) {
  const plate = formatPlate(moto.plate);
  const cover = pickCover([...jobs.flatMap((job) => job.photos), ...intake]);
  const thumbs = (photos: JobPhoto[]) =>
    Promise.all(photos.slice(0, PHOTOS_PER_ENTRY).map((p) => photo(p, 360, 264)));

  const entries = await Promise.all(
    jobs.map(async (job) => ({
      key: `job-${job.id}`,
      date: job.finishedAt ?? job.receivedAt,
      title: job.title,
      summary: job.publicSummary,
      notes: job.notes.map((n) => n.body).filter((body) => !aboutNextService(body)),
      photos: await thumbs(job.photos),
    })),
  );
  const arrived = intake[0];
  if (arrived) {
    entries.push({
      key: "intake",
      date: todayIso(arrived.createdAt),
      title: "Ingreso al taller",
      summary: null,
      notes: [],
      photos: await thumbs(intake),
    });
  }

  const chat = whatsappUrl(SHOP.whatsapp, `Hola! Tengo una consulta por la moto patente ${plate}.`);
  const links = [
    ["WhatsApp", chat ?? `https://wa.me/${SHOP.whatsapp}`],
    ["Opiniones", SHOP.mapsUrl],
    ["Instagram", SHOP.instagram],
  ] as const;

  return renderToBuffer(
    <HistoryDocument
      data={{
        title: `Historial ${plate}`,
        model: moto.model,
        details: [brandName(moto.brand), moto.year, moto.color, plate].filter(Boolean).join(" · "),
        make: await makeLogo(moto.brand),
        cover: cover ? await photo(cover, 1000, 438) : null,
        entries,
        codes: await Promise.all(
          links.map(async ([label, href]) => ({ label, href, image: await qr(href) })),
        ),
        issuedAt: todayIso(),
      }}
    />,
  );
}
