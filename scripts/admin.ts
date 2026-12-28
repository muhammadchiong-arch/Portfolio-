import "dotenv/config";
import { randomUUID } from "node:crypto";
import { createInterface } from "node:readline/promises";
import { PrismaPg } from "@prisma/adapter-pg";
import { hashPassword } from "better-auth/crypto";
import { z } from "zod";
import { PrismaClient } from "../lib/generated/prisma/client";

/** Makes the admin account. Run it again to set a new password if you forget the old one. */
const db = new PrismaClient({ adapter: new PrismaPg({ connectionString: process.env.DATABASE_URL }) });

async function main() {
  const prompt = createInterface({ input: process.stdin, output: process.stdout });
  const lines = prompt[Symbol.asyncIterator]();
  const ask = async (question: string) => {
    process.stdout.write(question);
    return String((await lines.next()).value ?? "").trim();
  };

  const email = z.email("That is not a valid email.").parse((await ask("Admin email: ")).toLowerCase());
  const existing = await db.user.findFirst();
  if (existing && existing.email !== email)
    throw new Error("There is already an admin account with a different email. This site has only one.");

  const password = z
    .string()
    .min(12, "Use at least 12 characters.")
    .max(128, "Use at most 128 characters.")
    .parse(await ask("New password, at least 12 characters (it shows while you type): "));
  prompt.close();

  const hash = await hashPassword(password);
  const id = existing?.id ?? randomUUID();
  await db.$transaction([
    db.user.upsert({ where: { id }, update: {}, create: { id, email, name: "Admin", emailVerified: true } }),
    db.account.deleteMany({ where: { userId: id, providerId: "credential" } }),
    db.account.create({ data: { id: randomUUID(), accountId: id, userId: id, providerId: "credential", password: hash } }),
    // A new password signs out every device.
    db.session.deleteMany({ where: { userId: id } }),
  ]);
  console.log(existing ? "\nPassword changed." : "\nAdmin account created.", "Sign in at /admin");
}

main()
  .catch((error) => {
    console.error(`\n${error instanceof z.ZodError ? error.issues[0].message : error instanceof Error ? error.message : error}`);
    process.exitCode = 1;
  })
  .finally(() => db.$disconnect());
