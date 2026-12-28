import { ArrowUpRight, Check, FileText, Film, Globe, Link2, Lock, PenTool } from "lucide-react";
import type { ReactNode } from "react";
import { GithubIcon } from "@/components/brand-icons";
import { FlowLine } from "@/components/flow-line";
import { Gallery } from "@/components/gallery";
import { ProjectStory } from "@/components/project-story";
import { StatusBadge } from "@/components/status";
import { ButtonLink, Tags } from "@/components/ui";
import { Video } from "@/components/video";
import type { ProjectFull } from "@/lib/content";
import { formatDay, projectTypeLabel } from "@/lib/format";
import { shownStage, shownStatus, storySteps, videoEmbed } from "@/lib/project";

const icon = { size: 18, strokeWidth: 1.75, "aria-hidden": true, className: "dp-icon" } as const;
const linkIcons = { VIDEO: Film, DOCUMENTATION: FileText, DESIGN: PenTool, OTHER: Link2 };
const newTab = { target: "_blank", rel: "noopener" } as const;

/** Says only what was checked, and when. Without a check it makes no claim. */
function demoText({ demoUrl, demoOk, demoCheckedAt }: ProjectFull) {
  if (!demoUrl) return "No public demo";
  if (!demoCheckedAt) return "Demo available";
  const day = formatDay(demoCheckedAt);
  return demoOk ? `Demo available, opened on ${day}` : demoOk === false ? `Demo did not open when checked on ${day}` : "Demo available";
}

function Part({ title, children }: { title: string; children: ReactNode }) {
  return <section className="grid gap-3"><h2 className="title-2">{title}</h2>{children}</section>;
}

/** The whole project page. The dashboard preview uses it too, so a draft looks exactly like the real page. */
export function ProjectView({ project }: { project: ProjectFull }) {
  const status = shownStatus(project);
  const stage = shownStage(project.stage, status);
  const embed = videoEmbed(project.videoUrl);
  const cover = project.images.find((image) => image.isThumbnail);
  const story = storySteps({ ...project, images: project.images.map(({ url, alt, caption }) => ({ url, alt, caption })) });
  const text = (title: string, value: string | null) => (value ? <Part title={title}><p className="body whitespace-pre-line">{value}</p></Part> : null);

  return (
    <>
      <header className="dp-reveal-load grid max-w-[46rem] gap-4 pt-6">
        <div className="flex flex-wrap items-center gap-3">
          <p className="label dp-secondary">{projectTypeLabel[project.type]}{project.category ? `, ${project.category}` : ""}</p>
          {status ? <StatusBadge status={status} /> : null}
        </div>
        <h1 className="display hero-title">{project.title}</h1>
        <p className="body-lg">{project.summary}</p>
        <Tags items={project.skills.map((s) => s.skill.name)} />
        {stage ? <p className="small dp-secondary">{stage}</p> : null}
        {project.demoUrl || project.repoUrl || project.figmaUrl || (project.videoUrl && !embed) ? (
          <div className="flex flex-wrap gap-3 pt-2">
            {project.demoUrl ? <ButtonLink href={project.demoUrl} {...newTab}><span>Visit website</span><ArrowUpRight {...icon} /></ButtonLink> : null}
            {project.repoUrl ? <ButtonLink variant="secondary" href={project.repoUrl} {...newTab}><GithubIcon /><span>View code</span></ButtonLink> : null}
            {project.figmaUrl ? <ButtonLink variant="secondary" href={project.figmaUrl} {...newTab}><PenTool {...icon} /><span>Figma prototype</span></ButtonLink> : null}
            {project.videoUrl && !embed ? <ButtonLink variant="secondary" href={project.videoUrl} {...newTab}><Film {...icon} /><span>Demo video</span></ButtonLink> : null}
          </div>
        ) : null}
      </header>

      {project.images.length ? (
        <section className="pt-12" aria-label="Screenshots">
          <Gallery images={project.images.map(({ id, url, alt, caption }) => ({ id, url, alt, caption }))} title={project.title} coverOnly={story.length > 0} morph={cover && { id: cover.id, name: `project-${project.slug}` }} />
        </section>
      ) : null}
      {embed ? <section className="max-w-[46rem] pt-12" aria-label="Demo video"><Video embed={embed} title={project.title} /></section> : null}

      <div className="grid gap-12 pt-12 md:grid-cols-[3fr_2fr]">
        <div className="grid max-w-[65ch] content-start gap-10">
          {project.flow.length ? <Part title="How it works"><FlowLine steps={project.flow} title={project.title} /></Part> : null}
          {project.description.length ? <Part title="Overview">{project.description.map((line) => <p key={line} className="body">{line}</p>)}</Part> : null}
          {story.length ? null : <>{text("The problem", project.problem)}{text("The solution", project.solution)}</>}
          {project.role || project.responsibilities.length ? (
            <Part title="My role">
              {project.role ? <p className="body whitespace-pre-line">{project.role}</p> : null}
              {project.responsibilities.length ? <ul className="dp-list body">{project.responsibilities.map((line) => <li key={line}>{line}</li>)}</ul> : null}
            </Part>
          ) : null}
          {story.length ? null : text("Challenges", project.challenges)}
          {text("What I learned", project.lessons)}
          {story.length ? null : text("Outcome", project.outcome)}
        </div>

        <div className="grid content-start gap-4 self-start md:sticky md:top-24">
          {project.features.length ? (
            <section aria-labelledby="features" className="dp-tile">
              <h2 id="features" className="title-3">What it does</h2>
              <ul className="grid gap-3">
                {project.features.map((feature) => <li key={feature} className="small flex gap-2"><Check {...icon} className="dp-icon mt-0.5 text-accent" />{feature}</li>)}
              </ul>
            </section>
          ) : null}
          <section aria-labelledby="access" className="dp-tile">
            <h2 id="access" className="title-3">Access</h2>
            <ul className="grid gap-3">
              <li className="small flex gap-2"><Globe {...icon} />{demoText(project)}</li>
              {project.repoPrivate ? <li className="small flex gap-2"><Lock {...icon} />Private repository</li>
                : project.repoUrl ? <li className="small flex gap-2"><GithubIcon />Public repository</li> : null}
            </ul>
            {project.links.length ? (
              <ul className="border-t border-line pt-2" aria-label="More links">
                {project.links.map((link) => {
                  const Icon = linkIcons[link.kind];
                  return <li key={link.id}><a className="dp-link control" href={link.url} {...newTab}><Icon {...icon} />{link.label}<ArrowUpRight {...icon} /></a></li>;
                })}
              </ul>
            ) : null}
          </section>
        </div>
      </div>
      {story.length ? <section className="pt-16" aria-label="Case study"><ProjectStory steps={story} /></section> : null}
    </>
  );
}
