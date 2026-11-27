import "server-only";
import { randomUUID } from "node:crypto";
import { mkdir, readFile, rm, writeFile } from "node:fs/promises";
import path from "node:path";
import {
  DeleteObjectCommand,
  GetObjectCommand,
  PutObjectCommand,
  S3Client,
} from "@aws-sdk/client-s3";
import { getSignedUrl } from "@aws-sdk/s3-request-presigner";
import sharp from "sharp";
import { env } from "./env";

/** Sin bucket configurado (desarrollo local) las fotos van a .local-storage/ */
const LOCAL_ROOT = path.join(process.cwd(), ".local-storage");

let client: S3Client | undefined;
function s3(config: NonNullable<typeof env.bucket>) {
  client ??= new S3Client({
    endpoint: config.endpoint,
    region: config.region,
    forcePathStyle: config.pathStyle,
    credentials: { accessKeyId: config.accessKeyId, secretAccessKey: config.secretAccessKey },
  });
  return client;
}

function localPath(key: string) {
  const full = path.join(LOCAL_ROOT, key);
  if (!full.startsWith(LOCAL_ROOT + path.sep)) throw new Error("Clave inválida");
  return full;
}

function requireStorage() {
  const config = env.bucket;
  if (!config && process.env.NODE_ENV === "production" && !process.env.ALLOW_LOCAL_STORAGE) {
    throw new Error("Falta configurar el bucket de fotos (BUCKET_*)");
  }
  return config;
}

export async function putObject(key: string, body: Buffer) {
  const config = requireStorage();
  if (config) {
    await s3(config).send(
      new PutObjectCommand({
        Bucket: config.name,
        Key: key,
        Body: body,
        ContentType: "image/webp",
        CacheControl: "private, max-age=31536000, immutable",
      }),
    );
    return;
  }
  await mkdir(path.dirname(localPath(key)), { recursive: true });
  await writeFile(localPath(key), body);
}

export async function deleteObject(key: string) {
  const config = requireStorage();
  if (config) {
    await s3(config).send(new DeleteObjectCommand({ Bucket: config.name, Key: key }));
    return;
  }
  await rm(localPath(key), { force: true });
}

/** Normaliza la foto (rota según EXIF, descarta metadatos como el GPS) y genera miniatura. */
export async function savePhoto(folder: string, input: Buffer) {
  const image = sharp(input, { failOn: "error", limitInputPixels: 60_000_000 }).rotate();
  const full = await image
    .clone()
    .resize({ width: 1600, height: 1600, fit: "inside", withoutEnlargement: true })
    .webp({ quality: 80 })
    .toBuffer({ resolveWithObject: true });
  const thumb = await image
    .clone()
    .resize({ width: 640, height: 480, fit: "cover", position: "attention" })
    .webp({ quality: 74 })
    .toBuffer();

  const base = `${folder}/${randomUUID()}`;
  const storageKey = `${base}.webp`;
  const thumbKey = `${base}-thumb.webp`;
  await Promise.all([putObject(storageKey, full.data), putObject(thumbKey, thumb)]);
  return { storageKey, thumbKey, width: full.info.width, height: full.info.height };
}

/** Los bytes de una foto, para armar documentos en el servidor. */
export async function readBytes(key: string): Promise<Buffer> {
  const config = requireStorage();
  if (!config) return readFile(localPath(key));
  const { Body } = await s3(config).send(new GetObjectCommand({ Bucket: config.name, Key: key }));
  if (!Body) throw new Error("La foto está vacía");
  return Buffer.from(await Body.transformToByteArray());
}

/** Devuelve una URL firmada (bucket) o los bytes (disco local). */
export async function readPhoto(key: string): Promise<{ url: string } | { body: Buffer }> {
  const config = requireStorage();
  if (config) {
    const command = new GetObjectCommand({ Bucket: config.name, Key: key });
    return { url: await getSignedUrl(s3(config), command, { expiresIn: 3600 }) };
  }
  return { body: await readFile(localPath(key)) };
}
