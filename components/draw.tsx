"use client";

import { useLayoutEffect, useRef, type CSSProperties, type ReactNode } from "react";

/**
 * Starts a drawing when it enters the view, once. The drawing itself is CSS.
 * The page is sent finished, and what is on screen at the start draws by itself. Only this script can make a drawing wait,
 * so nothing is lost without it.
 */
export function Draw({ children, className, style }: { children: ReactNode; className: string; style?: CSSProperties }) {
  const ref = useRef<HTMLDivElement>(null);
  const drawn = useRef(false);

  useLayoutEffect(() => {
    const el = ref.current;
    if (!el) return;
    let observer: IntersectionObserver | undefined;
    let timer: ReturnType<typeof setTimeout> | undefined;
    const start = () => { timer = setTimeout(() => { drawn.current = true; }, 1100); };
    if (!drawn.current && "IntersectionObserver" in window && el.getBoundingClientRect().top > window.innerHeight) {
      el.dataset.draw = "wait";
      observer = new IntersectionObserver(
        ([entry]) => {
          if (!entry.isIntersecting) return;
          el.dataset.draw = "in";
          start();
          observer?.disconnect();
        },
        // The tall area above the screen counts as seen, so a fast scroll cannot leave a line undrawn behind it.
        { rootMargin: "100000px 0px -12% 0px" },
      );
      observer.observe(el);
    } else start();

    return () => {
      observer?.disconnect();
      clearTimeout(timer);
      // Leaving the page and coming back shows the finished line. It does not draw a second time.
      if (drawn.current) el.dataset.draw = "done";
      else delete el.dataset.draw;
    };
  }, []);

  return <div ref={ref} className={className} style={style}>{children}</div>;
}
