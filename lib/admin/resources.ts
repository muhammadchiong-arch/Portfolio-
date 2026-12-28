import type { Field } from "@/lib/admin/fields";
import { experienceTypeLabel, linkKindLabel, projectStatusLabel, projectTypeLabel, skillGroups } from "@/lib/format";
import { toolIcons } from "@/lib/tool-icons";

const options = (labels: Record<string, string>) => Object.entries(labels).map(([value, label]) => ({ value, label }));
const published = (help: string): Field => ({ name: "published", label: "Show on the site", type: "checkbox", help });

export const serviceIcons = { "layout-dashboard": "Dashboard", code: "Code", database: "Database", wrench: "Wrench" };

/** Every list in the dashboard. The pages, forms and checks are all made from this. */
export const resources = {
  projects: {
    model: "project",
    title: "Projects",
    one: "project",
    nameField: "title",
    fields: [
      { name: "title", label: "Title", type: "text", required: true, max: 80, section: "Basics" },
      { name: "slug", label: "Page address", type: "text", max: 80, help: "The last part of the link. Leave it empty to make it from the title." },
      { name: "type", label: "Type", type: "select", required: true, options: options(projectTypeLabel) },
      { name: "category", label: "Category", type: "text", max: 40, help: "For example: Management system." },
      { name: "summary", label: "Summary", type: "textarea", required: true, max: 300, help: "One or two sentences. Shown on the card." },
      { name: "skills", label: "Built with", type: "skills", help: "Only what the project really uses." },
      { name: "status", label: "Status", type: "select", options: options(projectStatusLabel), section: "Status", help: "Live needs a website link and your confirmation below." },
      { name: "liveConfirmed", label: "I opened the live website and it works for everyone", type: "checkbox", help: "The Live badge stays hidden without this." },
      { name: "stage", label: "Status note", type: "text", max: 80, help: "A short detail, for example: Waiting for the owner's testing." },
      { name: "description", label: "Overview", type: "lines", help: "Each line becomes a paragraph.", section: "Case study" },
      { name: "problem", label: "The problem", type: "textarea", max: 1000 },
      { name: "solution", label: "The solution", type: "textarea", max: 1000 },
      { name: "features", label: "What it does", type: "lines", help: "One feature per line." },
      { name: "flow", label: "How it works, step by step", type: "lines", lines: { min: 3, max: 6, length: 24 }, help: "Optional. 3 to 6 short steps in order, one per line, up to 24 characters each. Only real steps of the system." },
      { name: "role", label: "My role", type: "textarea", max: 1000, help: "What you built yourself. Important for group work." },
      { name: "responsibilities", label: "What I was responsible for", type: "lines", help: "One per line." },
      { name: "challenges", label: "Challenges", type: "textarea", max: 2000 },
      { name: "lessons", label: "What I learned", type: "textarea", max: 2000 },
      { name: "outcome", label: "Outcome", type: "textarea", max: 1000, help: "What came out of it. Only results you can back up." },
      { name: "demoUrl", label: "Live website", type: "url", max: 500, section: "Links", help: "Every link here is public. Leave out anything private." },
      { name: "repoUrl", label: "Code on GitHub", type: "url", max: 500 },
      { name: "repoPrivate", label: "The repository is private", type: "checkbox", help: "Visitors see \"Private repository\" and never get the link." },
      { name: "figmaUrl", label: "Figma prototype", type: "url", max: 500 },
      { name: "videoUrl", label: "Demo video", type: "url", max: 500, help: "YouTube, Vimeo and Loom play on the page. Other addresses open in a new tab." },
      { name: "links", label: "More links", type: "links", options: options(linkKindLabel), help: "Documentation, recordings, design references and anything else that supports the project." },
      { name: "featured", section: "On the site", label: "Feature this project", type: "checkbox", help: "Shown first and larger. Only one project can be featured." },
      published("Off keeps it as a draft that only you can see."),
    ],
  },
  skills: {
    model: "skill",
    title: "Tools",
    one: "tool",
    nameField: "name",
    fields: [
      { name: "name", label: "Name", type: "text", required: true, max: 40 },
      { name: "category", label: "Group", type: "select", required: true, options: skillGroups.map((g) => ({ value: g.category, label: g.title })) },
      { name: "purpose", label: "What you use it for", type: "text", max: 60, help: "A few words, for example: Interface design." },
      { name: "level", label: "Experience", type: "text", max: 24, help: "Optional, in words. For example: Daily use, or Learning." },
      { name: "icon", label: "Icon", type: "select", options: options(Object.fromEntries(Object.entries(toolIcons).map(([key, { name }]) => [key, name]))), help: "Not in the list? Save first, then upload one below." },
      published("Only show tools you have really used. Off hides it from the tools section. Projects can still use it."),
    ],
  },
  experience: {
    model: "experience",
    title: "Experience",
    one: "experience",
    nameField: "title",
    fields: [
      { name: "title", label: "Role", type: "text", required: true, max: 100 },
      { name: "place", label: "Company or school", type: "text", required: true, max: 120 },
      { name: "type", label: "Type", type: "select", required: true, options: options(experienceTypeLabel) },
      { name: "startDate", label: "Start", type: "date" },
      { name: "endDate", label: "End", type: "date", help: "Leave it empty if you still do this." },
      { name: "periodLabel", label: "Date text", type: "text", max: 40, help: "Shown instead of the dates, for example 2026." },
      { name: "description", label: "What you do", type: "lines", help: "Each line becomes a paragraph." },
      published("Off hides it from the site."),
    ],
  },
  education: {
    model: "education",
    title: "Education",
    one: "education",
    nameField: "program",
    fields: [
      { name: "program", label: "Program", type: "text", required: true, max: 100 },
      { name: "school", label: "School", type: "text", required: true, max: 120 },
      { name: "department", label: "College or department", type: "text", max: 120 },
      { name: "location", label: "Location", type: "text", max: 80 },
      { name: "periodLabel", label: "Time", type: "text", required: true, max: 40, help: "For example: 4th-year student, or your graduation year." },
      { name: "coursework", label: "Coursework", type: "lines", help: "One course per line." },
      { name: "distinctions", label: "Distinctions", type: "lines", help: "One per line." },
      published("Off hides it from the site."),
    ],
  },
  certificates: {
    model: "certificate",
    title: "Certifications",
    one: "certificate",
    nameField: "title",
    fields: [
      { name: "title", label: "Certificate", type: "text", required: true, max: 120 },
      { name: "issuer", label: "Given by", type: "text", required: true, max: 120, help: "The school, company or platform that issued it." },
      { name: "issuedAt", label: "Date issued", type: "date", required: true },
      { name: "expiresAt", label: "Date it expires", type: "date", help: "Leave it empty if it does not expire." },
      { name: "credentialUrl", label: "Link to verify it", type: "url", max: 500, help: "The public page where others can check it." },
      { name: "credentialId", label: "Certificate number", type: "text", max: 80, help: "Shown on the site. Leave it out if it is private." },
      { name: "description", label: "What it covers", type: "textarea", max: 300 },
      published("Only show certificates you really have. The section appears on the site with the first one."),
    ],
  },
  services: {
    model: "service",
    title: "Services",
    one: "service",
    nameField: "title",
    fields: [
      { name: "title", label: "Title", type: "text", required: true, max: 80 },
      { name: "description", label: "Description", type: "textarea", required: true, max: 200 },
      { name: "icon", label: "Icon", type: "select", required: true, options: options(serviceIcons) },
      { name: "available", label: "Taking new work", type: "checkbox", help: "Off shows it as not available." },
      published("Vercel's free plan is for non-commercial sites. Move to a paid plan before you show services."),
    ],
  },
} satisfies Record<string, { model: "project" | "skill" | "experience" | "education" | "service" | "certificate"; title: string; one: string; nameField: string; fields: Field[] }>;

export type ResourceKey = keyof typeof resources;
export const isResource = (key: string): key is ResourceKey => Object.hasOwn(resources, key);

export const profileFields: Field[] = [
  { name: "name", label: "Full name", type: "text", required: true, max: 80 },
  { name: "shortName", label: "Short name", type: "text", required: true, max: 30, help: "Shown in the navigation bar." },
  { name: "title", label: "Professional title", type: "text", required: true, max: 60 },
  { name: "intro", label: "Introduction", type: "textarea", required: true, max: 200 },
  { name: "about", label: "About me", type: "lines", help: "Each line becomes a paragraph." },
  { name: "languages", label: "Languages you speak", type: "lines", help: "One per line." },
  { name: "isAvailable", label: "Availability", type: "choice", options: [{ value: "", label: "Do not show" }, { value: "yes", label: "Available for work" }, { value: "no", label: "Not available" }] },
  { name: "email", label: "Public email", type: "email" },
  { name: "location", label: "Location", type: "text", max: 80 },
  { name: "githubUrl", label: "GitHub link", type: "url" },
  { name: "linkedinUrl", label: "LinkedIn link", type: "url" },
  { name: "photoAlt", label: "Photo description", type: "text", max: 160, help: "Read aloud to visitors who cannot see the photo." },
  { name: "metaTitle", label: "Page title for search", type: "text", required: true, max: 70 },
  { name: "metaDescription", label: "Description for search", type: "textarea", required: true, max: 170 },
];
