import type { ExperienceType, ProjectType, SkillCategory } from "@/lib/generated/prisma/enums";

export const projectTypeLabel: Record<ProjectType, string> = {
  ACADEMIC: "Academic project",
  PERSONAL: "Personal project",
  FREELANCE: "Freelance project",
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
  { category: "TOOL", title: "Tools" },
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

const day = new Intl.DateTimeFormat("en", { month: "short", day: "numeric", year: "numeric", timeZone: "Asia/Manila" });

/** "Dec 28, 2026" in Philippine time, for the dashboard. */
export const formatDay = (date: Date) => day.format(date);
