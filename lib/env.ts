import "server-only";
import { z } from "zod";

const schema = z.object({
  DATABASE_URL: z.string().min(1, "DATABASE_URL is missing. Copy .env.example to .env and fill it in."),
  SITE_URL: z.url().default("http://localhost:3000"),
  BETTER_AUTH_SECRET: z.string().min(32, "BETTER_AUTH_SECRET is missing or shorter than 32 characters. See .env.example."),
  BLOB_READ_WRITE_TOKEN: z.string().optional(),
  RESEND_API_KEY: z.string().optional(),
  INQUIRY_EMAIL: z.email("INQUIRY_EMAIL must be a full email address.").optional(),
});

export const env = schema.parse({
  DATABASE_URL: process.env.DATABASE_URL ?? "",
  SITE_URL: process.env.SITE_URL || undefined,
  BETTER_AUTH_SECRET: process.env.BETTER_AUTH_SECRET ?? "",
  BLOB_READ_WRITE_TOKEN: process.env.BLOB_READ_WRITE_TOKEN || undefined,
  RESEND_API_KEY: process.env.RESEND_API_KEY || undefined,
  INQUIRY_EMAIL: process.env.INQUIRY_EMAIL || undefined,
});
