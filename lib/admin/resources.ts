import type { Field } from "@/lib/admin/fields";
import { experienceTypeLabel, projectTypeLabel, skillGroups } from "@/lib/format";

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
      { name: "title", label: "Title", type: "text", required: true, max: 80 },
      { name: "slug", label: "Page address", type: "text", max: 80, help: "The last part of the link. Leave it empty to make it from the title." },
      { name: "type", label: "Type", type: "select", required: true, options: options(projectTypeLabel) },
      { name: "stage", label: "Where it stands", type: "text", max: 80, help: "For example: In development." },
      { name: "summary", label: "Summary", type: "textarea", required: true, max: 300, help: "One or two sentences. Shown on the card." },
      { name: "description", label: "About the project", type: "lines", help: "Each line becomes a paragraph." },
      { name: "features", label: "What it does", type: "lines", help: "One feature per line." },
      { name: "skills", label: "Built with", type: "skills" },
      { name: "role", label: "My part", type: "textarea", max: 1000, help: "What you built yourself. Important for group work." },
      { name: "challenges", label: "Challenges", type: "textarea", max: 2000 },
      { name: "repoUrl", label: "Code link", type: "url" },
      { name: "demoUrl", label: "Live demo link", type: "url" },
      { name: "featured", label: "Feature this project", type: "checkbox", help: "Shown first and larger. Only one project can be featured." },
      published("Off keeps it as a draft that only you can see."),
    ],
  },
  skills: {
    model: "skill",
    title: "Skills",
    one: "skill",
    nameField: "name",
    fields: [
      { name: "name", label: "Name", type: "text", required: true, max: 40 },
      { name: "category", label: "Group", type: "select", required: true, options: skillGroups.map((g) => ({ value: g.category, label: g.title })) },
      published("Off hides it from the skills list. Projects can still use it."),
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
} satisfies Record<string, { model: "project" | "skill" | "experience" | "education" | "service"; title: string; one: string; nameField: string; fields: Field[] }>;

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
