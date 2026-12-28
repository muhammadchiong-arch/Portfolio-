import { ArrowLeft, ArrowUpRight, Check } from "lucide-react";
import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { GithubIcon } from "@/components/brand-icons";
import { ButtonLink, Tags } from "@/components/ui";
import { getProject, getProjects } from "@/lib/content";
import { projectTypeLabel } from "@/lib/format";

type Props = PageProps<"/projects/[slug]">;

export async function generateStaticParams() {
  const projects = await getProjects();
  // Next.js needs at least one page to check at build time, even when nothing is published.
  return projects.length ? projects.map(({ slug }) => ({ slug })) : [{ slug: "none" }];
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const project = await getProject((await params).slug);
  return project ? { title: project.title, description: project.summary } : { title: "Project not found" };
}

/** The address is read inside Suspense, so projects added after the last deployment also open. */
export default function ProjectPage({ params }: Props) {
  return (
    <Suspense fallback={<p className="container-page small dp-secondary min-h-dvh pt-8" role="status">Loading the project</p>}>
      <ProjectDetails params={params} />
    </Suspense>
  );
}

async function ProjectDetails({ params }: Pick<Props, "params">) {
  const project = await getProject((await params).slug);
  if (!project) notFound();

  return (
    <article className="container-page">
      <Link href="/#projects" className="dp-link control mt-4">
        <ArrowLeft size={18} strokeWidth={1.75} aria-hidden className="dp-icon" />All projects
      </Link>
      <header className="grid max-w-[46rem] gap-4 pt-6">
        <p className="label dp-secondary">{projectTypeLabel[project.type]}</p>
        <h1 className="display hero-title">{project.title}</h1>
        <p className="body-lg">{project.summary}</p>
        <Tags items={project.skills.map((s) => s.skill.name)} />
        {project.stage ? <p className="small dp-secondary">{project.stage}</p> : null}
        {project.repoUrl || project.demoUrl ? (
          <div className="flex flex-wrap gap-3 pt-2">
            {project.demoUrl ? <ButtonLink href={project.demoUrl}><span>Live demo</span><ArrowUpRight size={18} strokeWidth={1.75} aria-hidden className="dp-icon" /></ButtonLink> : null}
            {project.repoUrl ? <ButtonLink variant="secondary" href={project.repoUrl}><GithubIcon /><span>View code</span></ButtonLink> : null}
          </div>
        ) : null}
      </header>

      {project.images.length ? (
        <div className="grid gap-4 pt-12 md:grid-cols-2">
          {project.images.map((image) => (
            <div key={image.id} className="relative aspect-video overflow-hidden rounded-2xl border border-line bg-surface-2 first:md:col-span-2">
              <Image src={image.url} alt={image.alt} fill sizes="(min-width: 1200px) 1150px, 100vw" className="object-cover object-top" />
            </div>
          ))}
        </div>
      ) : null}

      <div className="grid gap-12 pt-12 md:grid-cols-[3fr_2fr]">
        <div className="grid max-w-[65ch] content-start gap-4">
          <h2 className="title-2">About the project</h2>
          {project.description.map((text) => <p key={text} className="body">{text}</p>)}
          {project.role ? <><h2 className="title-2 pt-6">My part</h2><p className="body">{project.role}</p></> : null}
          {project.challenges ? <><h2 className="title-2 pt-6">Challenges</h2><p className="body">{project.challenges}</p></> : null}
        </div>
        {project.features.length ? (
          <section aria-labelledby="features" className="dp-tile self-start">
            <h2 id="features" className="title-3">What it does</h2>
            <ul className="grid gap-3">
              {project.features.map((feature) => (
                <li key={feature} className="small flex gap-2">
                  <Check size={18} strokeWidth={1.75} aria-hidden className="dp-icon mt-0.5 text-accent" />{feature}
                </li>
              ))}
            </ul>
          </section>
        ) : null}
      </div>
    </article>
  );
}
