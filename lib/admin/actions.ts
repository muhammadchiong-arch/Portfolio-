"use server";

import { updateTag } from "next/cache";
import { redirect } from "next/navigation";
import { CONTENT_TAG } from "@/lib/content";
import { db } from "@/lib/db";
import { parseFields, slugify, type FieldErrors } from "@/lib/admin/fields";
import type { LinkValue } from "@/lib/admin/links";
import { isResource, profileFields, resources, type ResourceKey } from "@/lib/admin/resources";
import { table } from "@/lib/admin/table";
import { InquiryStatus, type LinkKind } from "@/lib/generated/prisma/enums";
import { checkLink } from "@/lib/link-check";
import { requireAdmin } from "@/lib/session";
import { removeFile, saveFile } from "@/lib/storage";
import { readPdf, readPicture, UploadError } from "@/lib/uploads";

export type ActionState = { ok?: boolean; message?: string; errors?: FieldErrors };

/** Actions can be called with any input, so the list name is checked here and not only in the page. */
function known(key: string): ResourceKey {
  if (!isResource(key)) throw new Error("Unknown list");
  return key;
}

const pictureOf = { skills: { column: "iconUrl", size: 128 }, certificates: { column: "imageUrl", size: 2000 } } as const;
const hasPicture = (key: ResourceKey): key is keyof typeof pictureOf => key in pictureOf;

const code = (error: unknown) => (error as { code?: string } | null)?.code;

export async function saveItem(resource: string, id: string | null, _: ActionState, form: FormData): Promise<ActionState> {
  await requireAdmin();
  const key = known(resource);
  const { data, errors } = parseFields(resources[key].fields, form);

  if (key === "projects") {
    data.slug = slugify(String(data.slug || data.title));
    if (!data.slug && !errors.title) errors.slug = "Use letters or numbers in the page address.";
    if (data.status === "LIVE") {
      if (!data.demoUrl) errors.demoUrl ??= "A live project needs its website link.";
      if (!data.liveConfirmed) errors.liveConfirmed ??= "Open the website first, then tick this to show it as live.";
    }
  }
  if (key === "experience") {
    if (!data.startDate && !data.periodLabel) errors.startDate ??= "Add a start date, or fill in the date text.";
    if (data.startDate instanceof Date && data.endDate instanceof Date && data.endDate < data.startDate)
      errors.endDate = "The end is before the start.";
  }
  if (key === "certificates" && data.issuedAt instanceof Date && data.expiresAt instanceof Date && data.expiresAt < data.issuedAt)
    errors.expiresAt = "It expires before it was issued.";
  if (Object.keys(errors).length) return { errors, message: "Some fields need a fix." };

  const { skills, links, ...values } = data;
  const parts = key === "projects" ? {
    skills: (skills as string[]).map((skillId, position) => ({ skillId, position })),
    links: (links as LinkValue[]).map((link, position) => ({ ...link, kind: link.kind as LinkKind, position })),
  } : null;

  let savedId = id;
  let confirmAgain = false;
  try {
    if (id) {
      if (key === "projects") {
        // A new address has not been checked yet, so the old result no longer counts.
        const old = await db.project.findUnique({ where: { id }, select: { demoUrl: true, liveConfirmed: true } });
        if (old?.demoUrl !== values.demoUrl) {
          Object.assign(values, { demoOk: null, demoCheckedAt: null });
          // The tick still on the form was given for the old address.
          confirmAgain = Boolean(old?.liveConfirmed && values.liveConfirmed);
          if (confirmAgain) values.liveConfirmed = false;
        }
      }
      await table(key).update({ where: { id }, data: { ...values, ...(parts && { skills: { deleteMany: {}, create: parts.skills }, links: { deleteMany: {}, create: parts.links } }) } });
    } else {
      const position = await table(key).count();
      savedId = (await table(key).create({ data: { ...values, position, ...(parts && { skills: { create: parts.skills }, links: { create: parts.links } }) } })).id;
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
  // The number makes every save a new address, so its message is shown again.
  redirect(`/admin/${key}/${id}?saved=${Date.now()}${confirmAgain ? "&confirm=1" : ""}`);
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
  const sameGroup = (row: (typeof rows)[number]) => key !== "skills" || row.category === rows[from].category;
  const target = step > 0 ? rows.findIndex((row, i) => i > from && sameGroup(row)) : rows.findLastIndex((row, i) => i < from && sameGroup(row));
  if (target < 0) return;
  [rows[from], rows[target]] = [rows[target], rows[from]];
  await Promise.all(rows.map((row, position) => (row.position === position ? null : table(key).update({ where: { id: row.id }, data: { position } }))));
  updateTag(CONTENT_TAG);
}

/** Only one project is featured at a time, so choosing one lets go of the other. */
export async function toggleFeatured(id: string) {
  await requireAdmin();
  const project = await db.project.findUnique({ where: { id }, select: { featured: true } });
  if (!project) return;
  await db.$transaction([
    db.project.updateMany({ where: { featured: true, id: { not: id } }, data: { featured: false } }),
    db.project.update({ where: { id }, data: { featured: !project.featured } }),
  ]);
  updateTag(CONTENT_TAG);
}

/** Restoring leaves the status empty, because only the owner knows where the project stands now. */
export async function toggleArchived(id: string) {
  await requireAdmin();
  const project = await db.project.findUnique({ where: { id }, select: { status: true } });
  if (!project) return;
  await db.project.update({ where: { id }, data: { status: project.status === "ARCHIVED" ? null : "ARCHIVED" } });
  updateTag(CONTENT_TAG);
}

/**
 * Visits the live websites the owner saved, never an address from a visitor.
 * It only stores the result: a short outage must not change where a project stands.
 */
export async function checkDemos() {
  await requireAdmin();
  const projects = await db.project.findMany({
    where: { demoUrl: { not: null }, OR: [{ demoCheckedAt: null }, { demoCheckedAt: { lt: new Date(Date.now() - 60_000) } }] },
    select: { id: true, demoUrl: true },
    orderBy: { demoCheckedAt: { sort: "asc", nulls: "first" } },
    take: 10,
  });
  await Promise.all(projects.map(async ({ id, demoUrl }) => {
    const demoOk = await checkLink(demoUrl!);
    // The address is matched again, in case it was changed during the check.
    await db.project.updateMany({ where: { id, demoUrl }, data: { demoOk, demoCheckedAt: new Date() } });
  }));
  updateTag(CONTENT_TAG);
}

export async function deleteItem(resource: string, id: string) {
  await requireAdmin();
  const key = known(resource);
  const files = key === "projects" ? (await db.projectImage.findMany({ where: { projectId: id } })).map((image) => image.url)
    : hasPicture(key) ? [(await table(key).findUnique({ where: { id } }))?.[pictureOf[key].column] as string | null] : [];
  try {
    await table(key).delete({ where: { id } });
  } catch (error) {
    if (code(error) !== "P2025") throw error;
  }
  await Promise.all(files.map(removeFile));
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

const imageOrder = [{ position: "asc" }, { createdAt: "asc" }] as const;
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
  }, "Resume saved. The View resume button is on the site.");
}

export async function removeResume() {
  await requireAdmin();
  const old = await db.siteProfile.findUniqueOrThrow({ where: { id: 1 } });
  await db.siteProfile.update({ where: { id: 1 }, data: { resumeUrl: null } });
  await removeFile(old.resumeUrl);
  updateTag(CONTENT_TAG);
}

function readWords(form: FormData): { alt: string; caption: string | null } | { message: string } {
  const [alt, caption] = ["alt", "caption"].map((name) => String(form.get(name) ?? "").trim());
  if (!alt || alt.length > 160) return { message: "Describe the picture in up to 160 characters." };
  if (caption.length > 160) return { message: "Use at most 160 characters for the caption." };
  return { alt, caption: caption || null };
}

/** Changes the words of a picture, and the picture itself when a new file is chosen. */
export async function updateProjectImage(id: string, _: ActionState, form: FormData): Promise<ActionState> {
  await requireAdmin();
  const words = readWords(form);
  if ("message" in words) return words;
  const old = await db.projectImage.findUnique({ where: { id } });
  if (!old) return { message: "This picture was deleted in the meantime." };
  const file = form.get("file");
  const hasFile = file instanceof File && file.size > 0;
  return upload(async () => {
    const url = hasFile ? await saveFile(await readPicture(file), webp) : old.url;
    try {
      await db.projectImage.update({ where: { id }, data: { ...words, url } });
    } catch (error) {
      if (hasFile) await removeFile(url);
      throw error;
    }
    if (hasFile) await removeFile(old.url);
  }, "Picture saved.");
}

export async function moveProjectImage(id: string, step: 1 | -1) {
  await requireAdmin();
  const image = await db.projectImage.findUnique({ where: { id } });
  if (!image) return;
  const images = await db.projectImage.findMany({ where: { projectId: image.projectId }, orderBy: [...imageOrder] });
  const from = images.findIndex((other) => other.id === id);
  const target = from + (step > 0 ? 1 : -1);
  if (!images[target]) return;
  [images[from], images[target]] = [images[target], images[from]];
  await db.$transaction(images.map((other, position) => db.projectImage.update({ where: { id: other.id }, data: { position } })));
  updateTag(CONTENT_TAG);
}

/** The one picture of a tool or a certificate. */
export async function uploadItemPicture(resource: string, id: string, _: ActionState, form: FormData): Promise<ActionState> {
  await requireAdmin();
  const key = known(resource);
  if (!hasPicture(key)) throw new Error("This list has no pictures");
  const { column, size } = pictureOf[key];
  return upload(async () => {
    const old = await table(key).findUnique({ where: { id } });
    if (!old) throw new UploadError("This was deleted in the meantime.");
    const url = await saveFile(await readPicture(form.get("file"), size), webp);
    try {
      await table(key).update({ where: { id }, data: { [column]: url } });
    } catch (error) {
      await removeFile(url);
      throw error;
    }
    await removeFile(old[column] as string | null);
  }, "Picture saved.");
}

export async function removeItemPicture(resource: string, id: string) {
  await requireAdmin();
  const key = known(resource);
  if (!hasPicture(key)) throw new Error("This list has no pictures");
  const { column } = pictureOf[key];
  const old = await table(key).findUnique({ where: { id } });
  if (!old) return;
  await table(key).update({ where: { id }, data: { [column]: null } });
  await removeFile(old[column] as string | null);
  updateTag(CONTENT_TAG);
}

export async function addProjectImage(projectId: string, _: ActionState, form: FormData): Promise<ActionState> {
  await requireAdmin();
  const words = readWords(form);
  if ("message" in words) return words;
  return upload(async () => {
    const images = await db.projectImage.findMany({ where: { projectId }, orderBy: { position: "desc" }, select: { position: true } });
    const position = images.length ? images[0].position + 1 : 0;
    if (images.length >= 12) throw new UploadError("A project can have up to 12 pictures.");
    const url = await saveFile(await readPicture(form.get("file")), webp);
    try {
      await db.projectImage.create({ data: { projectId, url, ...words, position, isThumbnail: !images.length } });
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
    const next = await db.projectImage.findFirst({ where: { projectId: image.projectId }, orderBy: [...imageOrder] });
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
