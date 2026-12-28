import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { ProjectView } from "@/components/project-view";
import { getProjectPreview } from "@/lib/content";
import { requireAdmin } from "@/lib/session";

export const metadata: Metadata = { title: "Preview" };

type Props = PageProps<"/admin/preview/[id]">;

// Dashboard pages wait for the session check and fresh data.
export const instant = false;

export default function PreviewPage({ params }: Props) {
  return <Suspense fallback={<p className="small dp-secondary p-6" role="status">Loading the preview</p>}><Preview params={params} /></Suspense>;
}

async function Preview({ params }: Pick<Props, "params">) {
  await requireAdmin();
  const { id } = await params;
  const project = await getProjectPreview(id);
  if (!project) notFound();
  return (
    <main id="main" className="pb-24">
      <div className="border-b border-line bg-surface">
        <div className="container-page flex flex-wrap items-center justify-between gap-x-4">
          <p className="small">{project.published ? "Preview. This project is on the site." : "Preview. Only you can see this draft."}</p>
          <Link href={`/admin/projects/${id}`} className="dp-link control">Back to editing</Link>
        </div>
      </div>
      <article className="container-page"><ProjectView project={project} /></article>
    </main>
  );
}
