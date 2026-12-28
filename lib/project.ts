import { projectStatusLabel } from "@/lib/format";
import type { ProjectStatus } from "@/lib/generated/prisma/enums";

type Secrets = { repoUrl: string | null; repoPrivate: boolean };
type StatusFacts = { status: ProjectStatus | null; liveConfirmed: boolean; demoUrl: string | null };

/** What visitors may see. The address of a private repository is dropped here, before anything is sent. */
export function toPublic<T extends Secrets>(project: T): T {
  return project.repoPrivate ? { ...project, repoUrl: null } : project;
}

/** Live is shown only when the owner confirmed it and there is a link to prove it. */
export function shownStatus({ status, liveConfirmed, demoUrl }: StatusFacts): ProjectStatus | null {
  return status === "LIVE" && !(liveConfirmed && demoUrl) ? null : status;
}

/** Once there is a status, a note that is only a status itself would repeat it, or argue with it. */
export function shownStage(stage: string | null, status: ProjectStatus | null) {
  const isStatus = Object.values(projectStatusLabel).some((label) => label.toLowerCase() === stage?.trim().toLowerCase());
  return status && isStatus ? null : stage;
}

/** The address of a player that can sit on the page, or null when the video can only be linked. */
export function videoEmbed(address: string | null): string | null {
  if (!address || !URL.canParse(address)) return null;
  const url = new URL(address);
  const host = url.hostname.replace(/^(www|m)\./, "");
  const parts = url.pathname.split("/").filter(Boolean);
  const clean = (id: string | null | undefined, rule: RegExp) => (id && rule.test(id) ? id : null);

  if (host === "youtube.com" || host === "youtu.be") {
    const raw = host === "youtu.be" ? parts[0] : parts[0] === "watch" ? url.searchParams.get("v") : ["shorts", "embed", "live"].includes(parts[0]) ? parts[1] : null;
    const id = clean(raw, /^[\w-]{11}$/);
    return id && `https://www.youtube-nocookie.com/embed/${id}?autoplay=1&rel=0`;
  }
  if (host === "vimeo.com") {
    const id = clean(parts[0], /^\d+$/);
    // Unlisted videos have a second part that the player asks for.
    const key = clean(parts[1] ?? url.searchParams.get("h"), /^[a-f0-9]+$/i);
    return id && `https://player.vimeo.com/video/${id}?autoplay=1&dnt=1${key ? `&h=${key}` : ""}`;
  }
  if (host === "loom.com" && parts[0] === "share") {
    const id = clean(parts[1], /^[a-f0-9]{32}$/);
    return id && `https://www.loom.com/embed/${id}?autoplay=1`;
  }
  return null;
}

/** How many of 6 columns each tile takes, so every row is full whatever the number of tiles. */
export function bentoSpans(count: number): number[] {
  if (count === 1) return [6];
  const wide = count % 3 === 0 ? 0 : count % 3 === 2 ? 2 : 4;
  return Array.from({ length: count }, (_, i) => (i < wide ? 3 : 2));
}

type StoryFacts<T> = { problem: string | null; solution: string | null; challenges: string | null; outcome: string | null; images: T[] };

/**
 * The parts of the scrolling story, each with a picture: the first picture goes with the first part, and so on.
 * It needs 3 written parts and 3 pictures. With less, the page keeps its normal layout.
 */
export function storySteps<T>({ problem, solution, challenges, outcome, images }: StoryFacts<T>) {
  const parts = [["The problem", problem], ["The solution", solution], ["Challenges", challenges], ["Outcome", outcome]].filter((part): part is [string, string] => Boolean(part[1]));
  if (parts.length < 3 || images.length < 3) return [];
  return parts.map(([title, text], i) => ({ title, text, image: images[Math.min(i, images.length - 1)] }));
}
