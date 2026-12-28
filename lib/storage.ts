import "server-only";
import { randomUUID } from "node:crypto";
import { mkdir, rm, writeFile } from "node:fs/promises";
import path from "node:path";
import { del, put } from "@vercel/blob";
import { env } from "@/lib/env";

const LOCAL = "/uploads/";
const localFolder = path.join(process.cwd(), "public", "uploads");
const useLocal = !env.BLOB_READ_WRITE_TOKEN && process.env.NODE_ENV !== "production";

/** Saves a checked file under a random name and returns its address. */
export async function saveFile(bytes: Buffer, type: { extension: "webp" | "pdf"; mime: string }) {
  const name = `${randomUUID()}.${type.extension}`;
  if (useLocal) {
    await mkdir(localFolder, { recursive: true });
    await writeFile(path.join(localFolder, name), bytes);
    return LOCAL + name;
  }
  if (!env.BLOB_READ_WRITE_TOKEN) throw new Error("File storage is not set up. Add BLOB_READ_WRITE_TOKEN.");
  const blob = await put(name, bytes, { access: "public", contentType: type.mime, token: env.BLOB_READ_WRITE_TOKEN });
  return blob.url;
}

/** Removes an uploaded file. Files that came with the site, like the first photo, are left alone. */
export async function removeFile(url: string | null | undefined) {
  if (!url) return;
  try {
    if (url.startsWith(LOCAL)) await rm(path.join(localFolder, path.basename(url)), { force: true });
    else if (new URL(url, "http://local").hostname.endsWith(".public.blob.vercel-storage.com"))
      await del(url, { token: env.BLOB_READ_WRITE_TOKEN });
  } catch (error) {
    // The content is already updated. A leftover file is not worth failing for.
    console.error("Could not remove an old file", error);
  }
}
