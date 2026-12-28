"use client";

import { useEffect, useRef } from "react";

/** The size of one panel. It matches the 40px grid of .dp-glow, so the lights sit inside the lines. */
const PANEL = 40;
const LIT = 520;
let played = false;

/**
 * The wall behind the portrait switches on once, panel by panel, like the LED walls I set up at events.
 * It is one tiny canvas where every pixel is one panel, made large by CSS. After about 1.5 seconds it is empty and stops.
 */
export function LedWall() {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current;
    const box = canvas?.parentElement;
    const draw = canvas?.getContext("2d");
    if (!canvas || !box || !draw || played || matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const columns = (canvas.width = Math.ceil(box.clientWidth / PANEL));
    const rows = (canvas.height = Math.ceil(box.clientHeight / PANEL));
    canvas.style.width = `${columns * PANEL}px`;
    canvas.style.height = `${rows * PANEL}px`;
    // The light starts at the bottom left and climbs along the slant of the logo.
    const delay = (x: number, y: number) => 250 + (x + (rows - 1 - y) * 0.75) * 45;
    const end = delay(columns - 1, 0) + LIT;

    let frame = 0;
    let last = 0;
    let time = 0;
    const step = (now: number) => {
      // Marked at the start, so leaving the page halfway does not play it again later.
      played = true;
      // While a page loads, the browser can stop for a moment. The lights then wait, or most of them would be skipped.
      time += last ? Math.min(now - last, 50) : 0;
      last = now;
      draw.clearRect(0, 0, columns, rows);
      for (let y = 0; y < rows; y++) {
        for (let x = 0; x < columns; x++) {
          const t = (time - delay(x, y)) / LIT;
          if (t <= 0 || t >= 1) continue;
          // Quickly on, slowly off.
          const light = t < 0.2 ? t / 0.2 : (1 - (t - 0.2) / 0.8) ** 2;
          draw.fillStyle = `rgb(134 165 255 / ${(light * 0.75).toFixed(3)})`;
          draw.fillRect(x, y, 1, 1);
        }
      }
      if (time < end) frame = requestAnimationFrame(step);
    };
    frame = requestAnimationFrame(step);
    return () => {
      cancelAnimationFrame(frame);
      draw.clearRect(0, 0, columns, rows);
    };
  }, []);

  return <canvas ref={ref} className="dp-led" width={1} height={1} />;
}
