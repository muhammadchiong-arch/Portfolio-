"use client";

import { useEffect, useRef } from "react";

/** A faint grid behind the introduction. On a computer, a soft light follows the pointer across it. */
export function HeroBackdrop() {
  const light = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = light.current;
    const tile = el?.parentElement?.parentElement;
    if (!el || !tile || !matchMedia("(hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)").matches) return;

    let frame = 0;
    let [x, y, toX, toY] = [0, 0, 0, 0];
    let placed = false;
    const step = () => {
      x += (toX - x) * 0.12;
      y += (toY - y) * 0.12;
      el.style.transform = `translate(${x}px, ${y}px) translate(-50%, -50%)`;
      // Stops by itself when the light has caught up, so a still page does no work.
      frame = Math.abs(toX - x) + Math.abs(toY - y) > 0.5 ? requestAnimationFrame(step) : 0;
    };
    const move = (event: PointerEvent) => {
      const box = tile.getBoundingClientRect();
      [toX, toY] = [event.clientX - box.left, event.clientY - box.top];
      if (!placed) [x, y, placed] = [toX, toY, true];
      el.style.opacity = "1";
      if (!frame) frame = requestAnimationFrame(step);
    };
    const leave = () => {
      el.style.opacity = "0";
      placed = false;
    };
    tile.addEventListener("pointermove", move);
    tile.addEventListener("pointerleave", leave);
    return () => {
      cancelAnimationFrame(frame);
      tile.removeEventListener("pointermove", move);
      tile.removeEventListener("pointerleave", leave);
    };
  }, []);

  return <div className="dp-backdrop" aria-hidden><div ref={light} className="dp-light" /></div>;
}
