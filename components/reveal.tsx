"use client";

import { useLayoutEffect, useRef, type ReactNode, type Ref } from "react";

/**
 * Fades its children in, each once, when they enter the view.
 * The page is sent with everything visible. Only this script can make a child wait, so nothing is lost without it,
 * and CSS keeps waiting children visible when reduced motion is on.
 */
export function Reveal({ children, className, as: Box = "div" }: { children: ReactNode; className?: string; as?: "div" | "ol" }) {
  const ref = useRef<HTMLElement>(null);
  // Coming back to a page starts the effect again. What was seen once stays.
  const seen = useRef(new WeakSet<Element>());

  useLayoutEffect(() => {
    const box = ref.current;
    if (!box || !("IntersectionObserver" in window)) return;
    // What is already on screen, or above it, stays put. Hiding it again would flicker.
    const items = (Array.from(box.children) as HTMLElement[]).filter((el) => !seen.current.has(el) && el.getBoundingClientRect().top > window.innerHeight);
    if (!items.length) return;

    const show = (el: HTMLElement, order: number) => {
      el.style.setProperty("--reveal-order", String(Math.min(order, 5)));
      el.dataset.reveal = "in";
      seen.current.add(el);
      observer.unobserve(el);
    };
    const observer = new IntersectionObserver(
      (entries) => entries.filter((e) => e.isIntersecting).forEach((e, i) => show(e.target as HTMLElement, i)),
      // The tall area above the screen counts as seen, so a fast scroll can never leave something hidden behind it.
      { rootMargin: "100000px 0px -8% 0px" },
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

  return <Box ref={ref as Ref<HTMLDivElement & HTMLOListElement>} className={className}>{children}</Box>;
}
