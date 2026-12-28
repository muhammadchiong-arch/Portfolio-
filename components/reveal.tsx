"use client";

import { useLayoutEffect, useRef, type ReactNode } from "react";

/**
 * Fades its children in, each once, when they enter the view.
 * CSS decides how a waiting child looks, so nothing is hidden when reduced motion is on.
 */
export function Reveal({ children, className }: { children: ReactNode; className?: string }) {
  const ref = useRef<HTMLDivElement>(null);

  useLayoutEffect(() => {
    const box = ref.current;
    if (!box || !("IntersectionObserver" in window)) return;
    const items = Array.from(box.children) as HTMLElement[];

    const show = (el: HTMLElement, order: number) => {
      el.style.setProperty("--reveal-order", String(Math.min(order, 5)));
      el.dataset.reveal = "in";
      observer.unobserve(el);
    };
    const observer = new IntersectionObserver(
      (entries) => entries.filter((e) => e.isIntersecting).forEach((e, i) => show(e.target as HTMLElement, i)),
      { rootMargin: "0px 0px -8% 0px" },
    );
    const onFocus = (event: FocusEvent) =>
      items.forEach((el) => {
        if (el.dataset.reveal === "wait" && el.contains(event.target as Node)) show(el, 0);
      });

    items.forEach((el) => {
      el.dataset.reveal = "wait";
      observer.observe(el);
    });
    box.addEventListener("focusin", onFocus);

    return () => {
      observer.disconnect();
      box.removeEventListener("focusin", onFocus);
      items.forEach((el) => {
        delete el.dataset.reveal;
        el.style.removeProperty("--reveal-order");
      });
    };
  }, []);

  return <div ref={ref} className={className}>{children}</div>;
}
