import { Archive, CircleCheck, CircleDot, CircleSlash, FlaskConical, Globe, Hammer, MailOpen, Pencil, Reply, Wrench, type LucideIcon } from "lucide-react";
import { projectStatusLabel as project } from "@/lib/format";

/** "dot" is the green light. It is kept for things that are true right now: live, and available. */
const states = {
  NEW: ["New", CircleDot, "accent"], READ: ["Read", MailOpen, "neutral"], REPLIED: ["Replied", Reply, "success"], ARCHIVED: [project.ARCHIVED, Archive, "neutral"],
  published: ["Published", Globe, "success"], draft: ["Hidden", Pencil, "neutral"],
  available: ["Available for work", "dot", "success"], unavailable: ["Not available", CircleSlash, "neutral"],
  LIVE: [project.LIVE, "dot", "success"], IN_DEVELOPMENT: [project.IN_DEVELOPMENT, Hammer, "accent"], COMPLETED: [project.COMPLETED, CircleCheck, "neutral"],
  PROTOTYPE: [project.PROTOTYPE, FlaskConical, "neutral"], MAINTENANCE: [project.MAINTENANCE, Wrench, "neutral"],
} as const satisfies Record<string, readonly [string, LucideIcon | "dot", string]>;

export function StatusBadge({ status }: { status: keyof typeof states }) {
  const [label, Icon, tone] = states[status];
  return (
    <span className={`dp-status label dp-status--${tone}`}>
      {Icon === "dot" ? <span className="dp-dot" aria-hidden /> : <Icon size={14} strokeWidth={1.75} aria-hidden className="dp-icon" />}{label}
    </span>
  );
}
