import { ArrowLeft } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense, ViewTransition } from "react";
import { ProjectView } from "@/components/project-view";
import { getProfile, getProject, getProjects } from "@/lib/content";

type Props = PageProps<"/projects/[slug]">;

export async function generateStaticParams() {
  const projects = await getProjects();
  // Next.js needs at least one page to check at build time, even when nothing is published.
  return projects.length ? projects.map(({ slug }) => ({ slug })) : [{ slug: "none" }];
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const project = await getProject((await params).slug);
  if (!project) return { title: "Project not found" };
  const { shortName: siteName } = await getProfile();
  const cover = project.images.find((image) => image.isThumbnail) ?? project.images[0];
  return {
    title: project.title,
    description: project.summary,
    alternates: { canonical: `/projects/${project.slug}` },
    // A shared project link shows the project, with its own screenshot when it has one.
    openGraph: { type: "article", siteName, title: project.title, description: project.summary, images: cover ? [{ url: cover.url, alt: cover.alt }] : [{ url: "/opengraph-image.png", width: 1200, height: 630, alt: "Muhammad Qhair H. Chiong, full-stack web developer" }] },
    twitter: { card: "summary_large_image" },
  };
}

/** The address is read inside Suspense, so projects added after the last deployment also open. */
export default function ProjectPage({ params }: Props) {
  return (
    <ViewTransition enter="page" exit="page" default="none">
      <article className="container-page">
        <Link href="/#projects" className="dp-link dp-link--back control mt-4">
          <ArrowLeft size={18} strokeWidth={1.75} aria-hidden className="dp-icon" />All projects
        </Link>
        <Suspense fallback={<Loading />}><ProjectDetails params={params} /></Suspense>
      </article>
    </ViewTransition>
  );
}

/** The same shape as the page that follows, so nothing jumps when it arrives. */
function Loading() {
  return (
    <div className="dp-loading grid min-h-dvh max-w-[46rem] content-start gap-4 pt-6" role="status">
      <span className="dp-sr">Loading the project</span>
      {["1.5rem", "3.75rem", "3.5rem", "2rem"].map((height, i) => <span key={height} className="dp-skeleton" style={{ height, width: ["30%", "70%", "100%", "55%"][i] }} />)}
    </div>
  );
}

async function ProjectDetails({ params }: Pick<Props, "params">) {
  const project = await getProject((await params).slug);
  if (!project) notFound();
  return <ProjectView project={project} />;
}
