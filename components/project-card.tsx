import { ArrowRight, ArrowUpRight, Check } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { ViewTransition } from "react";
import { FlowLine } from "@/components/flow-line";
import { StatusBadge } from "@/components/status";
import { Tags } from "@/components/ui";
import type { ProjectSummary } from "@/lib/content";
import { projectTypeLabel } from "@/lib/format";
import { shownStage, shownStatus } from "@/lib/project";

const icon = { size: 18, strokeWidth: 1.75, "aria-hidden": true, className: "dp-icon" } as const;

export function ProjectCard({ project }: { project: ProjectSummary }) {
  const picture = project.images[0];
  const status = shownStatus(project);
  const stage = shownStage(project.stage, status);
  const features = project.features.slice(0, project.featured ? 5 : 3);
  return (
    <article className={`dp-card dp-project ${project.featured ? "md:col-span-2" : ""} ${project.featured && picture ? "lg:grid lg:grid-cols-[3fr_2fr]" : ""}`}>
      {picture ? (
        <div className={`dp-frame relative aspect-video ${project.featured ? "lg:aspect-auto lg:min-h-96" : ""}`}>
          <ViewTransition name={`project-${project.slug}`} share="morph" default="none">
            <Image className="dp-media" src={picture.url} alt={picture.alt} fill sizes={project.featured ? "(min-width: 1024px) 700px, 100vw" : "(min-width: 768px) 600px, 100vw"} />
          </ViewTransition>
          {/* A shortcut for the pointer. The same list is on the project page, so nothing depends on hovering. */}
          {features.length ? (
            <ul className="dp-peek small" aria-hidden>
              {features.slice(0, 3).map((feature) => <li key={feature} className="flex gap-2"><Check {...icon} />{feature}</li>)}
            </ul>
          ) : null}
        </div>
      ) : null}
      <div className={project.featured && !picture ? "grid flex-1 md:grid-cols-[3fr_2fr]" : "grid flex-1"}>
        <div className="dp-project-body">
          <div className="dp-row">
            <p className="label dp-secondary">{projectTypeLabel[project.type]}{project.category ? `, ${project.category}` : ""}</p>
            {status ? <StatusBadge status={status} /> : null}
          </div>
          <h3 className={project.featured ? "title-2" : "title-3"}>
            <Link className="dp-stretch" href={`/projects/${project.slug}`}>{project.title}</Link>
          </h3>
          <p className={`dp-secondary ${project.featured ? "body" : "small"}`}>{project.summary}</p>
          {picture ? null : <FlowLine steps={project.flow} title={project.title} />}
          <Tags items={project.skills.map((s) => s.skill.name)} />
          {stage ? <p className="small dp-secondary">{stage}</p> : null}
          <div className="dp-project-foot">
            <span className="dp-cue control" aria-hidden>View project<ArrowRight {...icon} /></span>
            {project.demoUrl ? (
              <a className="dp-link dp-above control" href={project.demoUrl} target="_blank" rel="noopener" aria-label={`Visit the ${project.title} website, opens in a new tab`}>
                Visit website<ArrowUpRight {...icon} />
              </a>
            ) : null}
          </div>
        </div>
        {project.featured && !picture ? (
          <ul className="grid content-center gap-3 px-6 pb-6 md:py-6" aria-label={`What ${project.title} does`}>
            {features.map((feature) => (
              <li key={feature} className="small flex gap-2"><Check {...icon} className="dp-icon mt-0.5 text-accent" />{feature}</li>
            ))}
          </ul>
        ) : null}
      </div>
    </article>
  );
}
