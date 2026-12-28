import sharp from "sharp";
import { describe, expect, it, vi } from "vitest";

vi.mock("server-only", () => ({}));
const { readPdf, readPicture, sniff } = await import("@/lib/uploads");

const file = (bytes: Uint8Array<ArrayBuffer> | string, name: string, type: string) => new File([bytes], name, { type });
const png = async () => new Uint8Array(await sharp({ create: { width: 2600, height: 1300, channels: 3, background: "#648cff" } }).withExif({ IFD0: { Copyright: "secret-place" } }).png().toBuffer());

describe("uploads", () => {
  it("turns a picture into a smaller WebP without hidden details", async () => {
    const out = await readPicture(file(await png(), "a.png", "image/png"));
    const meta = await sharp(out).metadata();
    expect([sniff(out), meta.width, meta.height, meta.exif]).toEqual(["webp", 2000, 1000, undefined]);
  });
  it("refuses a web page named like a picture", async () =>
    expect(readPicture(file("<html><script>alert(1)</script></html>", "a.png", "image/png"))).rejects.toThrow("JPG, PNG or WebP"));
  it("refuses an SVG, which can carry code", async () =>
    expect(readPicture(file("<svg xmlns='http://www.w3.org/2000/svg' onload='x'/>", "a.svg", "image/svg+xml"))).rejects.toThrow());
  it("refuses a broken picture", async () =>
    expect(readPicture(file(new Uint8Array([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a, 0, 0, 0, 0, 0]), "a.png", "image/png"))).rejects.toThrow("damaged"));
  it("refuses a program named resume.pdf", async () => expect(readPdf(file("MZ\x90\x00 this is a program", "resume.pdf", "application/pdf"))).rejects.toThrow("PDF"));
  it("refuses a file over 4 MB", async () => expect(readPdf(file(new Uint8Array(4 * 1024 * 1024 + 1), "a.pdf", "application/pdf"))).rejects.toThrow("4 MB"));
  it("refuses an empty choice", async () => expect(readPdf(null)).rejects.toThrow("Choose a file"));
});
