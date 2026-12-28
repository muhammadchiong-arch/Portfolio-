"use client";

import { Menu, X } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { Logo } from "@/components/logo";
import { ThemeToggle } from "@/components/theme-toggle";

const links = [
  { label: "Projects", id: "projects" },
  { label: "Tools", id: "tools" },
  { label: "About", id: "about" },
  { label: "Contact", id: "contact" },
];

/** The section around the middle of the screen, or the last one at the end of the page. */
function useSection() {
  const path = usePathname();
  const [section, setSection] = useState("");

  useEffect(() => {
    if (path !== "/") return;
    let frame = 0;
    const read = () => {
      frame = 0;
      const atEnd = window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 4;
      const passed = links.filter(({ id }) => {
        const el = document.getElementById(id);
        return el && el.getBoundingClientRect().top < window.innerHeight / 2;
      });
      setSection((atEnd && window.scrollY > 0 ? links.at(-1) : passed.at(-1))?.id ?? "");
    };
    const queue = () => { frame ||= requestAnimationFrame(read); };
    queue();
    window.addEventListener("scroll", queue, { passive: true });
    window.addEventListener("resize", queue);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", queue);
      window.removeEventListener("resize", queue);
    };
  }, [path]);

  return path === "/" ? section : path.startsWith("/projects/") ? "projects" : "";
}

export function NavBar({ name }: { name: string }) {
  const [open, setOpen] = useState(false);
  const active = useSection();
  const list = useRef<HTMLUListElement>(null);
  const line = useRef<HTMLSpanElement>(null);
  const Icon = open ? X : Menu;

  useLayoutEffect(() => {
    const place = () => {
      const link = list.current?.querySelector<HTMLElement>("[aria-current]");
      if (!line.current) return;
      line.current.style.opacity = link ? "1" : "0";
      if (link) line.current.style.transform = `translateX(${link.offsetLeft + 12}px) scaleX(${link.offsetWidth - 24})`;
    };
    place();
    // The text gets wider or narrower when the font arrives.
    void document.fonts?.ready.then(place);
    window.addEventListener("resize", place);
    return () => window.removeEventListener("resize", place);
  }, [active]);

  return (
    <header className="dp-nav" onKeyDown={(event) => event.key === "Escape" && setOpen(false)}>
      <div className="dp-nav-bar">
        <Link className="dp-brand title-3" href="/"><Logo />{name}</Link>
        <nav id="main-menu" aria-label="Main" className={open ? "dp-nav-menu is-open" : "dp-nav-menu"}>
          <ul ref={list}>
            {links.map(({ label, id }) => (
              <li key={id}>
                <Link className="dp-navlink control" href={`/#${id}`} aria-current={active === id ? "location" : undefined} onClick={() => setOpen(false)}>{label}</Link>
              </li>
            ))}
          </ul>
          <span ref={line} className="dp-nav-line" aria-hidden />
        </nav>
        <div className="dp-nav-action"><ThemeToggle /></div>
        <button type="button" className="dp-nav-toggle" aria-expanded={open} aria-controls="main-menu" aria-label={open ? "Close menu" : "Open menu"} onClick={() => setOpen(!open)}>
          <Icon size={20} strokeWidth={1.75} aria-hidden className="dp-icon" />
        </button>
      </div>
    </header>
  );
}
