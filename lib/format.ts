import type { ExperienceType, LinkKind, ProjectStatus, ProjectType, SkillCategory } from "@/lib/generated/prisma/enums";

export const projectTypeLabel: Record<ProjectType, string> = {
  ACADEMIC: "Academic project",
  PERSONAL: "Personal project",
  FREELANCE: "Freelance project",
};

export const projectStatusLabel: Record<ProjectStatus, string> = {
  LIVE: "Live project",
  IN_DEVELOPMENT: "In development",
  COMPLETED: "Completed",
  PROTOTYPE: "Prototype",
  MAINTENANCE: "Maintenance",
  ARCHIVED: "Archived",
};

export const linkKindLabel: Record<LinkKind, string> = {
  VIDEO: "Video or recording",
  DOCUMENTATION: "Documentation",
  DESIGN: "Design reference",
  OTHER: "Other",
};

export const experienceTypeLabel: Record<ExperienceType, string> = {
  EMPLOYMENT: "Employment",
  FREELANCE: "Freelance",
  INTERNSHIP: "Internship",
  VOLUNTEER: "Volunteer",
  ACTIVITY: "School activity",
};

export const skillGroups: { category: SkillCategory; title: string }[] = [
  { category: "LANGUAGE", title: "Languages" },
  { category: "FRONTEND", title: "Frontend" },
  { category: "BACKEND", title: "Backend" },
  { category: "DATABASE", title: "Database" },
  { category: "TOOL", title: "Development environment" },
  { category: "HOSTING", title: "Hosting and deployment" },
  { category: "DESIGN", title: "Design and UI/UX" },
  { category: "AI", title: "AI-assisted development" },
];

const month = new Intl.DateTimeFormat("en", { month: "short", year: "numeric", timeZone: "UTC" });

/** "Mar 2024 to present", or the label when one is set. */
export function formatPeriod(item: { startDate: Date | null; endDate: Date | null; periodLabel: string | null }) {
  if (item.periodLabel) return item.periodLabel;
  if (!item.startDate) return "";
  const start = month.format(item.startDate);
  if (!item.endDate) return `${start} to present`;
  const end = month.format(item.endDate);
  return start === end ? start : `${start} to ${end}`;
}

/** "Issued Mar 2026", with the end when there is one. Says "until" and not "valid", which the site cannot know. */
export function formatIssued({ issuedAt, expiresAt }: { issuedAt: Date; expiresAt: Date | null }) {
  return `Issued ${month.format(issuedAt)}${expiresAt ? `, until ${month.format(expiresAt)}` : ""}`;
}

const day = new Intl.DateTimeFormat("en", { month: "short", day: "numeric", year: "numeric", timeZone: "Asia/Manila" });

/** "Dec 28, 2026" in Philippine time, for the dashboard. */
export const formatDay = (date: Date) => day.format(date);
