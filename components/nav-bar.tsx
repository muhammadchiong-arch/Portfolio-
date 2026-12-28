"use client";

import { Menu, X } from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import { ThemeToggle } from "@/components/theme-toggle";

const links = [
  { label: "Projects", href: "/#projects" },
  { label: "Skills", href: "/#skills" },
  { label: "About", href: "/#about" },
  { label: "Contact", href: "/#contact" },
];

export function NavBar({ name }: { name: string }) {
  const [open, setOpen] = useState(false);
  const Icon = open ? X : Menu;

  return (
    <header className="dp-nav" onKeyDown={(event) => event.key === "Escape" && setOpen(false)}>
      <div className="dp-nav-bar">
        <Link className="dp-brand title-3" href="/">{name}</Link>
        <nav id="main-menu" aria-label="Main" className={open ? "dp-nav-menu is-open" : "dp-nav-menu"}>
          <ul>
            {links.map((link) => (
              <li key={link.href}>
                <Link className="dp-navlink control" href={link.href} onClick={() => setOpen(false)}>{link.label}</Link>
              </li>
            ))}
          </ul>
        </nav>
        <div className="dp-nav-action"><ThemeToggle /></div>
        <button type="button" className="dp-nav-toggle" aria-expanded={open} aria-controls="main-menu" aria-label={open ? "Close menu" : "Open menu"} onClick={() => setOpen(!open)}>
          <Icon size={20} strokeWidth={1.75} aria-hidden className="dp-icon" />
        </button>
      </div>
    </header>
  );
}
