"use client";

import { Pause, Play } from "lucide-react";
import { useEffect, useRef, useState, type CSSProperties } from "react";
import { boardText, drawWord } from "@/lib/led-font";

const icon = { size: 18, strokeWidth: 1.75, "aria-hidden": true, className: "dp-icon" } as const;
const ROWS = 11;
/** One word sweeps in, stays long enough to read, and the next one follows. After the last word it starts again. */
const SWEEP = 350;
const HOLD = 1450;
const calm = () => matchMedia("(prefers-reduced-motion: reduce)").matches;

/**
 * The languages I speak, on a small LED board like the walls I set up at events.
 * It repeats while it is in view, until a visitor pauses it. Pressing a language shows that one and pauses the board.
 * Every pixel of the canvas is one light, and CSS makes it large. The names are also real text below, so nothing depends on the board.
 */
export function LedBoard({ languages }: { languages: string[] }) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const show = useRef<(index: number, sweep: boolean) => void>(() => {});
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  const next = useRef<() => void>(() => {});
  const looping = useRef(true);
  // Coming back from a project starts the effect again. The board then goes on from its last word.
  const played = useRef(false);
  const current = useRef(0);
  const [active, setActive] = useState(0);
  const [playing, setPlaying] = useState(true);
  const words = languages.map(boardText);
  const columns = Math.max(...words.map((word) => word.length)) * 6 + 3;
  const key = words.join("|");

  useEffect(() => {
    const el = canvas.current;
    const draw = el?.getContext("2d");
    if (!el || !draw) return;
    const list = key.split("|");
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
      const word = drawWord(list[index] ?? "", columns);
      if (!sweep || calm()) {
        lit = word;
        return paint(-1);
      }
      // It starts from the lights as they are now, so pressing twice never blinks.
      let start = 0;
      const step = (now: number) => {
        start ||= now;
        const head = Math.floor(((now - start) / SWEEP) * columns);
        lit = lit.map((column, x) => (x <= head ? word[x] : column));
        paint(head < columns ? head : -1);
        if (head < columns) frame = requestAnimationFrame(step);
      };
      frame = requestAnimationFrame(step);
    };

    let visible = false;
    const run = (index: number) => {
      played.current = true;
      current.current = index;
      setActive(index);
      show.current(index, true);
      wait();
    };
    next.current = () => run((current.current + 1) % list.length);
    const wait = () => {
      clearTimeout(timer.current);
      if (list.length > 1 && looping.current && visible && !calm()) timer.current = setTimeout(() => next.current(), SWEEP + HOLD);
    };
    // The board only runs while it can be seen.
    const observer = "IntersectionObserver" in window
      ? new IntersectionObserver(([entry]) => {
          visible = entry.isIntersecting;
          if (visible && !played.current && !calm()) run(0);
          else wait();
        }, { threshold: 0.6 })
      : null;

    if (played.current || calm() || !observer) show.current(current.current, false);
    else paint(-1);
    observer?.observe(el);
    return () => {
      observer?.disconnect();
      clearTimeout(timer.current);
      cancelAnimationFrame(frame);
    };
  }, [key, columns]);

  function play(on: boolean) {
    clearTimeout(timer.current);
    looping.current = on;
    setPlaying(on);
    if (on) next.current();
  }

  function pick(index: number) {
    play(false);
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
      <div className="flex items-end gap-2">
        <ul className="flex flex-1 flex-wrap gap-2" aria-label="Languages I speak">
          {languages.map((language, i) => (
            <li key={language}>
              {/* While the board runs only the look changes, so a screen reader does not announce every word. */}
              <button type="button" className="dp-pick control" data-active={i === active || undefined} aria-pressed={!playing && i === active} onClick={() => pick(i)}>{language}</button>
            </li>
          ))}
        </ul>
        {languages.length > 1 ? (
          <button type="button" className="dp-button dp-button--quiet dp-button--icon dp-board-play" aria-label={playing ? "Pause the language board" : "Play the language board"} onClick={() => play(!playing)}>
            {playing ? <Pause {...icon} /> : <Play {...icon} />}
          </button>
        ) : null}
      </div>
    </div>
  );
}
