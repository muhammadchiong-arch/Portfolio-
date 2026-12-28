"use server";

import { updateTag } from "next/cache";
import { redirect } from "next/navigation";
import { CONTENT_TAG } from "@/lib/content";
import { db } from "@/lib/db";
import { parseFields, slugify, type FieldErrors } from "@/lib/admin/fields";
import { isResource, profileFields, resources, type ResourceKey } from "@/lib/admin/resources";
import { table } from "@/lib/admin/table";
import { InquiryStatus } from "@/lib/generated/prisma/enums";
import { requireAdmin } from "@/lib/session";
import { removeFile, saveFile } from "@/lib/storage";
import { readPdf, readPicture, UploadError } from "@/lib/uploads";

export type ActionState = { ok?: boolean; message?: string; errors?: FieldErrors };

/** Actions can be called with any input, so the list name is checked here and not only in the page. */
function known(key: string): ResourceKey {
  if (!isResource(key)) throw new Error("Unknown list");
  return key;
}

const code = (error: unknown) => (error as { code?: string } | null)?.code;

export async function saveItem(resource: string, id: string | null, _: ActionState, form: FormData): Promise<ActionState> {
  await requireAdmin();
  const key = known(resource);
  const { data, errors } = parseFields(resources[key].fields, form);

  if (key === "projects") {
    data.slug = slugify(String(data.slug || data.title));
    if (!data.slug && !errors.title) errors.slug = "Use letters or numbers in the page address.";
  }
  if (key === "experience") {
    if (!data.startDate && !data.periodLabel) errors.startDate ??= "Add a start date, or fill in the date text.";
    if (data.startDate instanceof Date && data.endDate instanceof Date && data.endDate < data.startDate)
      errors.endDate = "The end is before the start.";
  }
  if (Object.keys(errors).length) return { errors, message: "Some fields need a fix." };

  const { skills, ...values } = data;
  const links = key === "projects" ? (skills as string[]).map((skillId, position) => ({ skillId, position })) : null;

  let savedId = id;
  try {
    if (id) {
      await table(key).update({ where: { id }, data: { ...values, ...(links && { skills: { deleteMany: {}, create: links } }) } });
    } else {
      const position = await table(key).count();
      savedId = (await table(key).create({ data: { ...values, position, ...(links && { skills: { create: links } }) } })).id;
    }
    if (key === "projects" && data.featured && savedId)
      await db.project.updateMany({ where: { id: { not: savedId }, featured: true }, data: { featured: false } });
  } catch (error) {
    if (code(error) === "P2002")
      return key === "projects"
        ? { errors: { slug: "Another project already uses this address." }, message: "Some fields need a fix." }
        : { errors: { [resources[key].nameField]: "This is already in the list." }, message: "Some fields need a fix." };
    if (code(error) === "P2025") return { message: "This was deleted in the meantime. Go back to the list." };
    throw error;
  }
  updateTag(CONTENT_TAG);
  if (!id) redirect(key === "projects" ? `/admin/projects/${savedId}?added=1` : `/admin/${key}?added=1`);
  return { ok: true, message: "Saved. The site shows the change now." };
}

export async function togglePublished(resource: string, id: string) {
  await requireAdmin();
  const row = await table(known(resource)).findUnique({ where: { id } });
  if (row) await table(known(resource)).update({ where: { id }, data: { published: !row.published } });
  updateTag(CONTENT_TAG);
}

export async function moveItem(resource: string, id: string, step: 1 | -1) {
  await requireAdmin();
  const key = known(resource);
  const rows = await table(key).findMany({ orderBy: [{ position: "asc" }, { createdAt: "asc" }] });
  const from = rows.findIndex((row) => row.id === id);
  if (from < 0) return;
  // Skills are shown in groups, so a skill moves past the next one of its own group.
  const sameGroup = (row: (typeof rows)[number]) => row.category === rows[from].category;
  const target = step > 0 ? rows.findIndex((row, i) => i > from && sameGroup(row)) : rows.findLastIndex((row, i) => i < from && sameGroup(row));
  if (target < 0) return;
  [rows[from], rows[target]] = [rows[target], rows[from]];
  await Promise.all(rows.map((row, position) => (row.position === position ? null : table(key).update({ where: { id: row.id }, data: { position } }))));
  updateTag(CONTENT_TAG);
}

export async function deleteItem(resource: string, id: string) {
  await requireAdmin();
  const key = known(resource);
  const images = key === "projects" ? await db.projectImage.findMany({ where: { projectId: id } }) : [];
  try {
    await table(key).delete({ where: { id } });
  } catch (error) {
    if (code(error) !== "P2025") throw error;
  }
  await Promise.all(images.map((image) => removeFile(image.url)));
  updateTag(CONTENT_TAG);
  redirect(`/admin/${key}?deleted=1`);
}

export async function saveProfile(_: ActionState, form: FormData): Promise<ActionState> {
  await requireAdmin();
  const { data, errors, ok } = parseFields(profileFields, form);
  if (!ok) return { errors, message: "Some fields need a fix." };
  await db.siteProfile.update({ where: { id: 1 }, data });
  updateTag(CONTENT_TAG);
  return { ok: true, message: "Saved. The site shows the change now." };
}

async function upload(work: () => Promise<void>, done: string): Promise<ActionState> {
  try {
    await work();
  } catch (error) {
    if (error instanceof UploadError) return { message: error.message };
    console.error("Upload failed", error);
    return { message: "The file could not be saved. Check that file storage is set up, then try again." };
  }
  updateTag(CONTENT_TAG);
  return { ok: true, message: done };
}

const webp = { extension: "webp", mime: "image/webp" } as const;
const pdf = { extension: "pdf", mime: "application/pdf" } as const;

export async function uploadPhoto(_: ActionState, form: FormData): Promise<ActionState> {
  await requireAdmin();
  return upload(async () => {
    const photoUrl = await saveFile(await readPicture(form.get("file")), webp);
    const old = await db.siteProfile.findUniqueOrThrow({ where: { id: 1 } });
    await db.siteProfile.update({ where: { id: 1 }, data: { photoUrl } });
    await removeFile(old.photoUrl);
  }, "New photo saved.");
}

export async function uploadResume(_: ActionState, form: FormData): Promise<ActionState> {
  await requireAdmin();
  return upload(async () => {
    const resumeUrl = await saveFile(await readPdf(form.get("file")), pdf);
    const old = await db.siteProfile.findUniqueOrThrow({ where: { id: 1 } });
    await db.siteProfile.update({ where: { id: 1 }, data: { resumeUrl } });
    await removeFile(old.resumeUrl);
  }, "Resume saved. The download button is on the site.");
}

export async function removeResume() {
  await requireAdmin();
  const old = await db.siteProfile.findUniqueOrThrow({ where: { id: 1 } });
  await db.siteProfile.update({ where: { id: 1 }, data: { resumeUrl: null } });
  await removeFile(old.resumeUrl);
  updateTag(CONTENT_TAG);
}

export async function addProjectImage(projectId: string, _: ActionState, form: FormData): Promise<ActionState> {
  await requireAdmin();
  const alt = String(form.get("alt") ?? "").trim();
  if (!alt || alt.length > 160) return { message: "Describe the picture in up to 160 characters." };
  return upload(async () => {
    const position = await db.projectImage.count({ where: { projectId } });
    if (position >= 12) throw new UploadError("A project can have up to 12 pictures.");
    const url = await saveFile(await readPicture(form.get("file")), webp);
    try {
      await db.projectImage.create({ data: { projectId, url, alt, position, isThumbnail: position === 0 } });
    } catch (error) {
      await removeFile(url);
      throw error;
    }
  }, "Picture added.");
}

export async function setThumbnail(id: string) {
  await requireAdmin();
  const image = await db.projectImage.findUnique({ where: { id } });
  if (!image) return;
  await db.$transaction([
    db.projectImage.updateMany({ where: { projectId: image.projectId }, data: { isThumbnail: false } }),
    db.projectImage.update({ where: { id }, data: { isThumbnail: true } }),
  ]);
  updateTag(CONTENT_TAG);
}

export async function deleteProjectImage(id: string) {
  await requireAdmin();
  const image = await db.projectImage.findUnique({ where: { id } });
  if (!image) return;
  await db.projectImage.delete({ where: { id } });
  if (image.isThumbnail) {
    const next = await db.projectImage.findFirst({ where: { projectId: image.projectId }, orderBy: { position: "asc" } });
    if (next) await db.projectImage.update({ where: { id: next.id }, data: { isThumbnail: true } });
  }
  await removeFile(image.url);
  updateTag(CONTENT_TAG);
}

export async function setInquiryStatus(id: string, status: string) {
  await requireAdmin();
  if (!Object.hasOwn(InquiryStatus, status)) throw new Error("Unknown status");
  await db.inquiry.updateMany({ where: { id }, data: { status: status as InquiryStatus } });
  // Inquiries are never cached. This refreshes the counts on the page.
  updateTag("inquiries");
}

export async function deleteInquiry(id: string) {
  await requireAdmin();
  await db.inquiry.deleteMany({ where: { id } });
  redirect("/admin/inquiries?deleted=1");
}
