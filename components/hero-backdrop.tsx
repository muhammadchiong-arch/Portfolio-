"use client";

import { useEffect, useRef } from "react";
import { LedWall } from "@/components/led-wall";

/**
 * What sits behind the introduction, and behind the person in the photo ("photo").
 * On a computer, a soft light follows the pointer. Each box draws its own light from the same
 * pointer position, so it looks like one light passing from one box to the other.
 */
export function HeroBackdrop({ photo = false }: { photo?: boolean }) {
  const light = useRef<HTMLDivElement>(null);

  // A page you left is kept, and its CSS starts again when you come back. This mark tells the hero text it was already typed.
  useEffect(() => {
    let seen = false;
    const frame = requestAnimationFrame(() => { seen = true; });
    return () => {
      cancelAnimationFrame(frame);
      if (seen) document.documentElement.dataset.heroTyped = "";
    };
  }, []);

  useEffect(() => {
    const el = light.current;
    const box = el?.parentElement;
    const hero = el?.closest("[data-hero]");
    if (!el || !box || !(hero instanceof HTMLElement) || !matchMedia("(hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)").matches) return;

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
      const { left, top } = box.getBoundingClientRect();
      [toX, toY] = [event.clientX - left, event.clientY - top];
      if (!placed) [x, y, placed] = [toX, toY, true];
      el.style.opacity = "1";
      if (!frame) frame = requestAnimationFrame(step);
    };
    const leave = () => {
      el.style.opacity = "0";
      placed = false;
    };
    hero.addEventListener("pointermove", move);
    hero.addEventListener("pointerleave", leave);
    return () => {
      cancelAnimationFrame(frame);
      hero.removeEventListener("pointermove", move);
      hero.removeEventListener("pointerleave", leave);
    };
  }, []);

  return (
    <div className={photo ? "dp-backdrop dp-backdrop--photo" : "dp-backdrop"} aria-hidden>
      {photo ? <div className="dp-glow"><LedWall /></div> : null}
      <div ref={light} className="dp-light" />
    </div>
  );
}
