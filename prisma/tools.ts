import "dotenv/config";
import { pathToFileURL } from "node:url";
import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient } from "../lib/generated/prisma/client";
import type { SkillCategory } from "../lib/generated/prisma/enums";
import { toolIcons } from "../lib/tool-icons";

export const toolIconByName: Record<string, string> = {
  ...Object.fromEntries(Object.entries(toolIcons).map(([key, { name }]) => [name, key])),
  HTML: "html5",
};

/** Suggestions only. They are added hidden, and the owner publishes the ones that are really used. */
export const suggestions: [name: string, category: SkillCategory, purpose: string][] = [
  ["Express.js", "BACKEND", "Web servers and APIs"],
  ["phpMyAdmin", "DATABASE", "Managing MySQL databases"],
  ["Prisma", "DATABASE", "Database access from TypeScript"],
  ["Visual Studio Code", "TOOL", "Code editor"],
  ["GitHub", "TOOL", "Hosting code"],
  ["XAMPP", "TOOL", "Local PHP and MySQL server"],
  ["Postman", "TOOL", "Testing APIs"],
  ["Vercel", "HOSTING", "Hosting for Next.js"],
  ["GitHub Pages", "HOSTING", "Hosting for static sites"],
  ["Cloudflare", "HOSTING", "Domains and delivery"],
  ["InfinityFree", "HOSTING", "Hosting for PHP"],
  ["Figma", "DESIGN", "Interface design"],
  ["FigJam", "DESIGN", "Planning and diagrams"],
  ["Canva", "DESIGN", "Quick graphics"],
  ["Adobe Photoshop", "DESIGN", "Image editing"],
  ["ChatGPT", "AI", "Research and problem solving"],
  ["Claude", "AI", "Coding and review"],
  ["Google Gemini", "AI", "Research"],
  ["GitHub Copilot", "AI", "Code suggestions"],
  ["Cursor", "AI", "AI code editor"],
  ["Perplexity", "AI", "Finding sources"],
];

/** Safe to run again: it only fills in empty icons and adds names that are not in the list yet. */
async function main() {
  const db = new PrismaClient({ adapter: new PrismaPg({ connectionString: process.env.DATABASE_URL }) });
  try {
    for (const { id, name } of await db.skill.findMany({ where: { icon: null } }))
      if (toolIconByName[name]) await db.skill.update({ where: { id }, data: { icon: toolIconByName[name] } });
    const start = await db.skill.count();
    const { count } = await db.skill.createMany({
      data: suggestions.map(([name, category, purpose], i) => ({ name, category, purpose, icon: toolIconByName[name], published: false, position: start + i })),
      skipDuplicates: true,
    });
    console.log(`Added ${count} hidden suggestions. Publish the tools you use in the dashboard, under Tools.`);
  } finally {
    await db.$disconnect();
  }
}

// Only when it is started directly, not when the seed reads the lists above.
if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href)
  main().catch((error) => {
    console.error(error);
    process.exitCode = 1;
  });
