import { Archive, CircleCheck, CircleDot, CircleSlash, Globe, MailOpen, Pencil, Reply, type LucideIcon } from "lucide-react";

const states = {
  NEW: ["New", CircleDot, "accent"], READ: ["Read", MailOpen, "neutral"], REPLIED: ["Replied", Reply, "success"], ARCHIVED: ["Archived", Archive, "neutral"],
  published: ["Published", Globe, "success"], draft: ["Hidden", Pencil, "neutral"],
  available: ["Available for work", CircleCheck, "success"], unavailable: ["Not available", CircleSlash, "neutral"],
} as const satisfies Record<string, readonly [string, LucideIcon, string]>;

export function StatusBadge({ status }: { status: keyof typeof states }) {
  const [label, Icon, tone] = states[status];
  return <span className={`dp-status label dp-status--${tone}`}><Icon size={14} strokeWidth={1.75} aria-hidden className="dp-icon" />{label}</span>;
}
