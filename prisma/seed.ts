import "dotenv/config";
import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient } from "../lib/generated/prisma/client";
import { education, experience, profile, projects, services, skills } from "./content";
import { toolIconByName } from "./tools";

const db = new PrismaClient({ adapter: new PrismaPg({ connectionString: process.env.DATABASE_URL }) });

async function main() {
  // Running this twice must never overwrite changes made in the dashboard.
  if (await db.siteProfile.count()) {
    console.log("The database already has content. Nothing was changed.");
    return;
  }

  await db.$transaction(async (tx) => {
    await tx.siteProfile.create({ data: { ...profile, id: 1 } });
    for (const [position, [name, category, published = true]] of skills.entries())
      await tx.skill.create({ data: { name, category, published, position, icon: toolIconByName[name] } });
    for (const [position, { stack, ...project }] of projects.entries())
      await tx.project.create({
        data: {
          ...project,
          position,
          skills: { create: stack.map((name, i) => ({ position: i, skill: { connect: { name } } })) },
        },
      });
    for (const [position, data] of experience.entries()) await tx.experience.create({ data: { ...data, position } });
    for (const [position, data] of education.entries()) await tx.education.create({ data: { ...data, position } });
    for (const [position, data] of services.entries()) await tx.service.create({ data: { ...data, position } });
  }, { timeout: 60_000 });

  console.log(`Added ${projects.length} projects, ${skills.length} skills and the rest of the first content.`);
}

main()
  .catch((error) => {
    console.error(error);
    process.exitCode = 1;
  })
  .finally(() => db.$disconnect());
