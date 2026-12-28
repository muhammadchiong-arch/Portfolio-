import { ArrowDown, ArrowLeft, ArrowUp, ExternalLink, Eye } from "lucide-react";
import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ConfirmButton } from "@/components/admin/confirm-button";
import { ItemForm } from "@/components/admin/item-form";
import { DoneNotice, PageHead } from "@/components/admin/page-head";
import { UploadForm } from "@/components/admin/upload-form";
import { addProjectImage, deleteItem, deleteProjectImage, moveProjectImage, removeItemPicture, saveItem, setThumbnail, updateProjectImage, uploadItemPicture } from "@/lib/admin/actions";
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
  const [choices, picked, images, links] = isProject
    ? await Promise.all([
        db.skill.findMany({ orderBy: [{ category: "asc" }, { position: "asc" }] }),
        db.projectSkill.findMany({ where: { projectId: id } }),
        db.projectImage.findMany({ where: { projectId: id }, orderBy: [{ position: "asc" }, { createdAt: "asc" }] }),
        db.projectLink.findMany({ where: { projectId: id }, orderBy: { position: "asc" } }),
      ])
    : [[], [], [], []];
  const name = row ? String(row[nameField]) : "";
  const values = toFormValues(fields, row ? { ...row, skills: picked.map((p) => p.skillId), links } : { available: true });

  return (
    <>
      <Link href={`/admin/${resource}`} className="dp-link control mb-2"><ArrowLeft size={18} strokeWidth={1.75} aria-hidden className="dp-icon" />{title}</Link>
      <PageHead
        title={row ? name : `Add ${one}`}
        action={isProject && row ? (
          <div className="flex flex-wrap gap-5">
            <a className="dp-link control" href={`/admin/preview/${id}`} target="_blank"><Eye size={18} strokeWidth={1.75} aria-hidden className="dp-icon" />Preview</a>
            {row.published ? <a className="dp-link control" href={`/projects/${row.slug}`} target="_blank"><ExternalLink size={18} strokeWidth={1.75} aria-hidden className="dp-icon" />View page</a> : null}
          </div>
        ) : null}
      />
      <DoneNotice query={await searchParams} />
      {/* A new version of the row makes a new form, so it never saves old values over a change made in the list. */}
      <ItemForm key={`${id} ${row?.updatedAt.getTime()}`} action={saveItem.bind(null, resource, isNew ? null : id)} fields={fields} values={values} choices={choices.map((s) => ({ value: s.id, label: s.name }))} label={isNew ? `Add ${one}` : "Save"} />

      {isProject && row ? (
        <section className="mt-12 max-w-[44rem]" aria-labelledby="pictures">
          <h2 id="pictures" className="title-3">Pictures</h2>
          <p className="small dp-secondary mt-2 mb-4">Real screenshots only. Hide names and details of real people first.</p>
          {images.length ? (
            <ul className="mb-6 grid gap-4 sm:grid-cols-2">
              {images.map((image, i) => (
                <li key={image.id} className="dp-card overflow-hidden">
                  <div className="relative aspect-video bg-surface-2"><Image src={image.url} alt={image.alt} fill sizes="350px" className="object-cover object-top" /></div>
                  <div className="grid gap-3 p-4">
                    <p className="small">{image.caption ?? image.alt}</p>
                    <div className="flex flex-wrap items-center gap-2">
                      {image.isThumbnail ? <span className="label dp-secondary">Card picture</span> : (
                        <form action={setThumbnail.bind(null, image.id)}><button className="dp-button dp-button--secondary dp-button--sm control">Use on card</button></form>
                      )}
                      <ConfirmButton small action={deleteProjectImage.bind(null, image.id)} label="Delete" title="Delete this picture?" text="It is removed from the site and from storage." />
                      {([[-1, "earlier", ArrowUp, i === 0], [1, "later", ArrowDown, i === images.length - 1]] as const).map(([step, word, Icon, off]) => (
                        <form key={word} action={moveProjectImage.bind(null, image.id, step)}>
                          <button className="dp-button dp-button--quiet dp-button--icon dp-button--sm" disabled={off} aria-label={`Show "${image.alt}" ${word}`}><Icon size={18} strokeWidth={1.75} aria-hidden className="dp-icon" /></button>
                        </form>
                      ))}
                    </div>
                    <details>
                      <summary className="control min-h-11 cursor-pointer content-center">Edit or replace</summary>
                      <UploadForm key={image.url} action={updateProjectImage.bind(null, image.id)} accept="image/jpeg,image/png,image/webp" label="New picture (optional)" button="Save picture" describe={image} fileOptional />
                    </details>
                  </div>
                </li>
              ))}
            </ul>
          ) : null}
          <UploadForm key={images.length} action={addProjectImage.bind(null, id)} accept="image/jpeg,image/png,image/webp" label="Add a picture" button="Upload picture" describe={{ alt: "", caption: null }} />
        </section>
      ) : null}

      {resource === "skills" && row ? (
        <section className="mt-12 grid max-w-[44rem] justify-items-start gap-4" aria-labelledby="icon">
          <h2 id="icon" className="title-3">Your own icon</h2>
          {row.iconUrl ? (
            <div className="flex items-center gap-4">
              <Image src={String(row.iconUrl)} alt="The icon now" width={40} height={40} className="size-10 object-contain" />
              <ConfirmButton small action={removeItemPicture.bind(null, resource, id)} label="Remove" title="Remove this icon?" text="The one from the list, or the group's icon, is shown instead." />
            </div>
          ) : <p className="small dp-secondary">For tools that are not in the icon list. A square picture with a clear background works best.</p>}
          <UploadForm key={String(row.iconUrl)} action={uploadItemPicture.bind(null, resource, id)} accept="image/png,image/webp,image/jpeg" label="Icon" button="Upload icon" />
        </section>
      ) : null}

      {resource === "certificates" && row ? (
        <section className="mt-12 grid max-w-[44rem] justify-items-start gap-4" aria-labelledby="scan">
          <h2 id="scan" className="title-3">Picture of the certificate</h2>
          <p className="small dp-secondary">Optional. Anyone can open it, so cover private details such as your address or ID number first.</p>
          {row.imageUrl ? (
            <>
              <Image src={String(row.imageUrl)} alt="The picture now" width={320} height={226} className="h-auto rounded-lg border border-line" />
              <ConfirmButton small action={removeItemPicture.bind(null, resource, id)} label="Remove" title="Remove this picture?" text="It is removed from the site and from storage." />
            </>
          ) : null}
          <UploadForm key={String(row.imageUrl)} action={uploadItemPicture.bind(null, resource, id)} accept="image/jpeg,image/png,image/webp" label="Picture" button="Upload picture" />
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
