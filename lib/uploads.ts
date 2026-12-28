import "server-only";
import sharp from "sharp";

export const MAX_UPLOAD = 4 * 1024 * 1024;

/** Finds the real file type from its first bytes. The name and the type sent by the browser can lie. */
export function sniff(bytes: Buffer): "jpeg" | "png" | "webp" | "pdf" | null {
  if (bytes.length < 12) return null;
  if (bytes[0] === 0xff && bytes[1] === 0xd8 && bytes[2] === 0xff) return "jpeg";
  if (bytes.subarray(0, 8).equals(Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]))) return "png";
  if (bytes.toString("latin1", 0, 4) === "RIFF" && bytes.toString("latin1", 8, 12) === "WEBP") return "webp";
  if (bytes.toString("latin1", 0, 5) === "%PDF-") return "pdf";
  return null;
}

export class UploadError extends Error {}

async function read(file: FormDataEntryValue | null) {
  if (!(file instanceof File) || file.size === 0) throw new UploadError("Choose a file first.");
  if (file.size > MAX_UPLOAD) throw new UploadError("The file is larger than 4 MB. Choose a smaller one.");
  return Buffer.from(await file.arrayBuffer());
}

/** Redraws the picture as WebP. This also removes hidden details, such as where a photo was taken. */
export async function readPicture(file: FormDataEntryValue | null, size = 2000) {
  const bytes = await read(file);
  const type = sniff(bytes);
  if (!type || type === "pdf") throw new UploadError("Use a JPG, PNG or WebP picture.");
  try {
    return await sharp(bytes, { limitInputPixels: 50_000_000 })
      .rotate()
      .resize({ width: size, height: size, fit: "inside", withoutEnlargement: true })
      .webp({ quality: 84 })
      .toBuffer();
  } catch {
    throw new UploadError("This picture is damaged or too large to open. Try another one.");
  }
}

export async function readPdf(file: FormDataEntryValue | null) {
  const bytes = await read(file);
  if (sniff(bytes) !== "pdf") throw new UploadError("Use a PDF file.");
  return bytes;
}
