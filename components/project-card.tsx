import Image from "next/image";
import Link from "next/link";
import { Check } from "lucide-react";
import { Tags } from "@/components/ui";
import type { ProjectSummary } from "@/lib/content";
import { projectTypeLabel } from "@/lib/format";

export function ProjectCard({ project }: { project: ProjectSummary }) {
  const picture = project.images[0];
  return (
    <article className={`dp-card dp-project ${project.featured ? "md:col-span-2" : ""}`}>
      {picture ? (
        <div className="dp-frame relative aspect-video">
          <Image className="dp-media" src={picture.url} alt={picture.alt} fill sizes="(min-width: 768px) 600px, 100vw" />
        </div>
      ) : null}
      <div className={project.featured && !picture ? "grid md:grid-cols-[3fr_2fr]" : ""}>
        <div className="dp-project-body">
          <p className="label dp-secondary">{projectTypeLabel[project.type]}</p>
          <h3 className={project.featured ? "title-2" : "title-3"}>
            <Link className="dp-stretch" href={`/projects/${project.slug}`}>{project.title}</Link>
          </h3>
          <p className={`dp-secondary ${project.featured ? "body" : "small"}`}>{project.summary}</p>
          <Tags items={project.skills.map((s) => s.skill.name)} />
          {project.stage ? <p className="small dp-secondary">{project.stage}</p> : null}
        </div>
        {project.featured && !picture ? (
          <ul className="grid content-center gap-3 px-6 pb-6 md:py-6" aria-label={`What ${project.title} does`}>
            {project.features.slice(0, 5).map((feature) => (
              <li key={feature} className="small flex gap-2">
                <Check size={18} strokeWidth={1.75} aria-hidden className="dp-icon mt-0.5 text-accent" />
                {feature}
              </li>
            ))}
          </ul>
        ) : null}
      </div>
    </article>
  );
}
