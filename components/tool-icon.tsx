import { Bot, Cloud, Code, Database, LayoutDashboard, PenTool, Server, Wrench } from "lucide-react";
import Image from "next/image";
import type { SkillCategory } from "@/lib/generated/prisma/enums";
import { toolIcons } from "@/lib/tool-icons";

export const categoryIcons = { LANGUAGE: Code, FRONTEND: LayoutDashboard, BACKEND: Server, DATABASE: Database, TOOL: Wrench, HOSTING: Cloud, DESIGN: PenTool, AI: Bot } satisfies Record<SkillCategory, unknown>;

/** An uploaded icon, a brand icon, or the icon of the group. The name is always next to it, so it is decoration. */
export function ToolIcon({ tool }: { tool: { icon: string | null; iconUrl: string | null; category: SkillCategory } }) {
  if (tool.iconUrl) return <Image src={tool.iconUrl} alt="" width={20} height={20} className="dp-icon size-5 object-contain" />;
  const brand = tool.icon && Object.hasOwn(toolIcons, tool.icon) ? toolIcons[tool.icon] : null;
  if (brand?.path) return <svg width={20} height={20} viewBox="0 0 24 24" fill="currentColor" aria-hidden className="dp-icon"><path d={brand.path} /></svg>;
  const Icon = brand ? Database : categoryIcons[tool.category];
  return <Icon size={20} strokeWidth={1.75} aria-hidden className="dp-icon" />;
}
