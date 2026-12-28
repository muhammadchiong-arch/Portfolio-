import { ArrowLeft, ExternalLink } from "lucide-react";
import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ConfirmButton } from "@/components/admin/confirm-button";
import { ItemForm } from "@/components/admin/item-form";
import { DoneNotice, PageHead } from "@/components/admin/page-head";
import { UploadForm } from "@/components/admin/upload-form";
import { addProjectImage, deleteItem, deleteProjectImage, saveItem, setThumbnail } from "@/lib/admin/actions";
import { toFormValues } from "@/lib/admin/fields";
import { isResource, resources } from "@/lib/admin/resources";
import { table } from "@/lib/admin/table";
import { db } from "@/lib/db";
import { requireAdmin } from "@/lib/session";

type Props = PageProps<"/admin/[resource]/[id]">;

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { resource, id } = await params;
  return { title: isResource(resource) ? `${id === "new" ? "Add" : "Edit"} ${resources[resource].one}` : "Not found" };
}

// Dashboard pages wait for the session check and fresh data.
export const instant = false;

export default async function EditPage({ params, searchParams }: Props) {
  await requireAdmin();
  const { resource, id } = await params;
  if (!isResource(resource)) notFound();
  const { title, one, nameField, fields } = resources[resource];
  const isNew = id === "new";
  const isProject = resource === "projects";

  const row = isNew ? null : await table(resource).findUnique({ where: { id } });
  if (!isNew && !row) notFound();
  const [choices, picked, images] = isProject
    ? await Promise.all([
        db.skill.findMany({ orderBy: [{ category: "asc" }, { position: "asc" }] }),
        db.projectSkill.findMany({ where: { projectId: id } }),
        db.projectImage.findMany({ where: { projectId: id }, orderBy: { position: "asc" } }),
      ])
    : [[], [], []];
  const name = row ? String(row[nameField]) : "";
  const values = toFormValues(fields, row ? { ...row, skills: picked.map((p) => p.skillId) } : { available: true });

  return (
    <>
      <Link href={`/admin/${resource}`} className="dp-link control mb-2"><ArrowLeft size={18} strokeWidth={1.75} aria-hidden className="dp-icon" />{title}</Link>
      <PageHead
        title={row ? name : `Add ${one}`}
        action={isProject && row?.published ? <a className="dp-link control" href={`/projects/${row.slug}`} target="_blank"><ExternalLink size={18} strokeWidth={1.75} aria-hidden className="dp-icon" />View page</a> : null}
      />
      <DoneNotice query={await searchParams} />
      <ItemForm key={id} action={saveItem.bind(null, resource, isNew ? null : id)} fields={fields} values={values} choices={choices.map((s) => ({ value: s.id, label: s.name }))} label={isNew ? `Add ${one}` : "Save"} />

      {isProject && row ? (
        <section className="mt-12 max-w-[44rem]" aria-labelledby="pictures">
          <h2 id="pictures" className="title-3">Pictures</h2>
          <p className="small dp-secondary mt-2 mb-4">Real screenshots only. Hide names and details of real people first.</p>
          {images.length ? (
            <ul className="mb-6 grid gap-4 sm:grid-cols-2">
              {images.map((image) => (
                <li key={image.id} className="dp-card overflow-hidden">
                  <div className="relative aspect-video bg-surface-2"><Image src={image.url} alt={image.alt} fill sizes="350px" className="object-cover object-top" /></div>
                  <div className="grid gap-3 p-4">
                    <p className="small">{image.alt}</p>
                    <div className="flex flex-wrap items-center gap-2">
                      {image.isThumbnail ? <span className="label dp-secondary">Card picture</span> : (
                        <form action={setThumbnail.bind(null, image.id)}><button className="dp-button dp-button--secondary dp-button--sm control">Use on card</button></form>
                      )}
                      <ConfirmButton small action={deleteProjectImage.bind(null, image.id)} label="Delete" title="Delete this picture?" text="It is removed from the site and from storage." />
                    </div>
                  </div>
                </li>
              ))}
            </ul>
          ) : null}
          <UploadForm key={images.length} action={addProjectImage.bind(null, id)} accept="image/jpeg,image/png,image/webp" label="Add a picture" button="Upload picture" describe />
        </section>
      ) : null}

      {row ? (
        <div className="mt-12 max-w-[44rem] border-t border-line pt-6">
          <ConfirmButton action={deleteItem.bind(null, resource, id)} label={`Delete ${one}`} title={`Delete ${name}?`} text="This cannot be undone. To take it off the site for now, hide it instead." />
        </div>
      ) : null}
    </>
  );
}
