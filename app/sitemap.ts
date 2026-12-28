import type { MetadataRoute } from "next";
import { getProjects } from "@/lib/content";
import { env } from "@/lib/env";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const projects = await getProjects();
  return [
    { url: env.SITE_URL },
    ...projects.map((project) => ({ url: `${env.SITE_URL}/projects/${project.slug}`, lastModified: project.updatedAt })),
  ];
}
