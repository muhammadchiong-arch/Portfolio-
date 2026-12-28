import type { CSSProperties } from "react";
import { Draw } from "@/components/draw";

const DRAW = 900;
const NODE = 150;

/**
 * When the line reaches a point on its way (0 to 1), in milliseconds.
 * This is --ease-out, cubic-bezier(0.16, 1, 0.3, 1), read backwards: from distance to time.
 */
function reachedAt(distance: number) {
  const s = 1 - Math.cbrt(1 - distance);
  const time = 3 * (1 - s) ** 2 * s * 0.16 + 3 * (1 - s) * s ** 2 * 0.3 + s ** 3;
  return Math.round(Math.min(time * DRAW, DRAW - NODE));
}

/** The steps of a system, from start to finish, joined by the blue line. No steps, no line. */
export function FlowLine({ steps, title }: { steps: string[]; title: string }) {
  if (steps.length < 2) return null;
  return (
    <div className="dp-flow-box">
      <Draw className={`dp-flow ${steps.length > 4 ? "dp-flow--long" : ""}`} style={{ "--steps": steps.length } as CSSProperties}>
        <span className="dp-flow-path" aria-hidden><span className="dp-flow-dot" /></span>
        <ol aria-label={`How ${title} works, step by step`}>
          {steps.map((step, i) => <li key={i} className="label" style={{ "--at": `${reachedAt(i / (steps.length - 1))}ms` } as CSSProperties}>{step}</li>)}
        </ol>
      </Draw>
    </div>
  );
}
