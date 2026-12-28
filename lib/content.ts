import "server-only";
import { cacheLife, cacheTag } from "next/cache";
import { db } from "@/lib/db";
import { toPublic } from "@/lib/project";

/** The dashboard will clear this tag after every change, so visitors see the update. */
export const CONTENT_TAG = "content";

const skillNames = {
  orderBy: { position: "asc" },
  select: { skill: { select: { name: true } } },
} as const;

const projectParts = {
  skills: skillNames,
  images: { orderBy: { position: "asc" } },
  links: { orderBy: { position: "asc" } },
} as const;

export async function getProfile() {
  "use cache";
  cacheLife("hours");
  cacheTag(CONTENT_TAG);
  return db.siteProfile.findUniqueOrThrow({ where: { id: 1 } });
}

/** Published projects only. Hidden ones never leave the server. */
export async function getProjects() {
  "use cache";
  cacheLife("hours");
  cacheTag(CONTENT_TAG);
  const projects = await db.project.findMany({
    where: { published: true },
    orderBy: [{ featured: "desc" }, { position: "asc" }],
    include: { skills: skillNames, images: { where: { isThumbnail: true }, take: 1 } },
  });
  // Archived work goes last. The sort keeps the order of everything else.
  return projects.map(toPublic).sort((a, b) => Number(a.status === "ARCHIVED") - Number(b.status === "ARCHIVED"));
}

export async function getProject(slug: string) {
  "use cache";
  cacheLife("hours");
  cacheTag(CONTENT_TAG);
  const project = await db.project.findFirst({ where: { slug, published: true }, include: projectParts });
  return project && toPublic(project);
}

/** For the dashboard only: also finds drafts, and is never cached. Call requireAdmin() first. */
export async function getProjectPreview(id: string) {
  const project = await db.project.findUnique({ where: { id }, include: projectParts });
  return project && toPublic(project);
}

export async function getSkills() {
  "use cache";
  cacheLife("hours");
  cacheTag(CONTENT_TAG);
  return db.skill.findMany({ where: { published: true }, orderBy: { position: "asc" } });
}

export async function getServices() {
  "use cache";
  cacheLife("hours");
  cacheTag(CONTENT_TAG);
  return db.service.findMany({ where: { published: true }, orderBy: { position: "asc" } });
}

export async function getCertificates() {
  "use cache";
  cacheLife("hours");
  cacheTag(CONTENT_TAG);
  return db.certificate.findMany({ where: { published: true }, orderBy: [{ position: "asc" }, { createdAt: "asc" }] });
}

export async function getTimeline() {
  "use cache";
  cacheLife("hours");
  cacheTag(CONTENT_TAG);
  const [experience, education] = await Promise.all([
    db.experience.findMany({ where: { published: true }, orderBy: { position: "asc" } }),
    db.education.findMany({ where: { published: true }, orderBy: { position: "asc" } }),
  ]);
  return { experience, education };
}

export type ProjectFull = NonNullable<Awaited<ReturnType<typeof getProject>>>;
export type ProjectSummary = Awaited<ReturnType<typeof getProjects>>[number];
