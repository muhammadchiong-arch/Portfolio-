"use client";

import { useEffect, useRef, useState, type CSSProperties } from "react";
import { boardText, drawWord } from "@/lib/led-font";

const ROWS = 11;
/** One word sweeps in, stays, and the next one follows. Five words take about 4 seconds, then the board rests. */
const SWEEP = 350;
const HOLD = 550;
const calm = () => matchMedia("(prefers-reduced-motion: reduce)").matches;

/**
 * The languages I speak, on a small LED board like the walls I set up at events.
 * It runs through them once when it enters the view. Pressing a language shows it again.
 * Every pixel of the canvas is one light, and CSS makes it large. The names are also real text below, so nothing depends on the board.
 */
export function LedBoard({ languages }: { languages: string[] }) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const show = useRef<(index: number, sweep: boolean) => void>(() => {});
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  // Coming back from a project starts the effect again. The board then only shows its last word.
  const played = useRef(false);
  const current = useRef(0);
  const [active, setActive] = useState(0);
  const words = languages.map(boardText);
  const columns = Math.max(...words.map((word) => word.length)) * 6 + 3;
  const key = words.join("|");

  useEffect(() => {
    const el = canvas.current;
    const draw = el?.getContext("2d");
    if (!el || !draw) return;
    const list = key.split("|");
    // With many languages each one stays a shorter time, so the whole run is always under 5 seconds.
    const hold = Math.min(HOLD, 4500 / list.length - SWEEP);
    let lit: number[] = Array.from({ length: columns }, () => 0);
    let frame = 0;

    const paint = (head: number) => {
      draw.clearRect(0, 0, columns, ROWS);
      for (let x = 0; x < columns; x++)
        for (let y = 0; y < ROWS; y++) {
          const on = (lit[x] >> y) & 1;
          // The column that is switching now is a little brighter, like a scan.
          draw.fillStyle = on ? "#a9c0ff" : x === head ? "rgb(134 165 255 / 0.45)" : "rgb(134 165 255 / 0.13)";
          draw.fillRect(x, y, 1, 1);
        }
    };

    show.current = (index, sweep) => {
      cancelAnimationFrame(frame);
      const next = drawWord(list[index] ?? "", columns);
      if (!sweep || calm()) {
        lit = next;
        return paint(-1);
      }
      // It starts from the lights as they are now, so pressing twice never blinks.
      let start = 0;
      const step = (now: number) => {
        start ||= now;
        const head = Math.floor(((now - start) / SWEEP) * columns);
        lit = lit.map((column, x) => (x <= head ? next[x] : column));
        paint(head < columns ? head : -1);
        if (head < columns) frame = requestAnimationFrame(step);
      };
      frame = requestAnimationFrame(step);
    };

    const run = (index: number) => {
      played.current = true;
      current.current = index;
      setActive(index);
      show.current(index, true);
      if (index < list.length - 1) timer.current = setTimeout(() => run(index + 1), SWEEP + hold);
    };
    const observer = "IntersectionObserver" in window
      ? new IntersectionObserver(([entry]) => {
          if (!entry.isIntersecting) return;
          observer?.disconnect();
          if (!played.current) run(0);
        }, { threshold: 0.6 })
      : null;

    if (played.current || calm() || !observer) show.current(current.current, false);
    else {
      paint(-1);
      observer.observe(el);
    }
    return () => {
      observer?.disconnect();
      clearTimeout(timer.current);
      cancelAnimationFrame(frame);
    };
  }, [key, columns]);

  function pick(index: number) {
    clearTimeout(timer.current);
    played.current = true;
    current.current = index;
    setActive(index);
    show.current(index, true);
  }

  return (
    <div className="grid gap-4">
      <div className="dp-board" style={{ aspectRatio: `${columns} / ${ROWS}`, "--columns": columns } as CSSProperties} aria-hidden>
        <canvas ref={canvas} width={columns} height={ROWS} />
      </div>
      <ul className="flex flex-wrap gap-2" aria-label="Languages I speak">
        {languages.map((language, i) => (
          <li key={language}>
            <button type="button" className="dp-pick control" aria-pressed={i === active} onClick={() => pick(i)}>{language}</button>
          </li>
        ))}
      </ul>
    </div>
  );
}
