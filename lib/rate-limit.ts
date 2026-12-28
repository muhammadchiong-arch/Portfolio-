import "server-only";
import { createHmac, randomUUID } from "node:crypto";
import { headers } from "next/headers";
import { db } from "@/lib/db";
import { env } from "@/lib/env";

/** Allows `max` tries per visitor in `seconds`. The address is stored scrambled, never as it is. */
export async function allowTry(name: string, max: number, seconds: number) {
  const address = (await headers()).get("x-forwarded-for")?.split(",")[0].trim() || "unknown";
  const key = `${name}:${createHmac("sha256", env.BETTER_AUTH_SECRET).update(address).digest("hex").slice(0, 32)}`;
  const now = Date.now();
  // One statement, so two messages sent at the same moment are both counted.
  const [row] = await db.$queryRaw<{ count: number }[]>`
    INSERT INTO "rate_limit" ("id", "key", "count", "lastRequest") VALUES (${randomUUID()}, ${key}, 1, ${now})
    ON CONFLICT ("key") DO UPDATE SET
      "count" = CASE WHEN "rate_limit"."lastRequest" < ${now - seconds * 1000} THEN 1 ELSE "rate_limit"."count" + 1 END,
      "lastRequest" = CASE WHEN "rate_limit"."lastRequest" < ${now - seconds * 1000} THEN ${now} ELSE "rate_limit"."lastRequest" END
    RETURNING "count"`;
  return row.count <= max;
}
