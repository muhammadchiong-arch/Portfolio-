"use client";

import { Moon, Sun } from "lucide-react";
import { type MouseEvent, useSyncExternalStore } from "react";
import { THEME_KEY } from "@/lib/theme";
import { sweepTheme } from "@/lib/theme-sweep";

const root = () => document.documentElement;
const current = () => (root().getAttribute("data-theme") === "light" ? "light" : "dark");

function subscribe(onChange: () => void) {
  const observer = new MutationObserver(onChange);
  observer.observe(root(), { attributes: true, attributeFilter: ["data-theme"] });
  return () => observer.disconnect();
}

/** The theme asked for last. The page shows it a moment later, so a quick second press must not read it from the page. */
let asked: "light" | "dark" | null = null;

export function ThemeToggle() {
  const theme = useSyncExternalStore(subscribe, current, () => "dark" as const);

  function change(event: MouseEvent<HTMLButtonElement>) {
    const next = (asked ?? current()) === "dark" ? "light" : "dark";
    asked = next;
    sweepTheme(next, event.currentTarget, () => root().setAttribute("data-theme", next));
    try {
      localStorage.setItem(THEME_KEY, next);
    } catch {
      // Private browsing can block storage. The switch still works for this visit.
    }
  }

  return (
    <button type="button" className="dp-button dp-button--quiet dp-button--icon dp-theme" aria-label={`Switch to ${theme === "dark" ? "light" : "dark"} mode`} onClick={change}>
      {/* Both are always there. The styles show the right one, so it is correct before the script runs. */}
      <Sun size={20} strokeWidth={1.75} aria-hidden className="dp-icon dp-theme-icon dp-theme-sun" />
      <Moon size={20} strokeWidth={1.75} aria-hidden className="dp-icon dp-theme-icon dp-theme-moon" />
    </button>
  );
}
