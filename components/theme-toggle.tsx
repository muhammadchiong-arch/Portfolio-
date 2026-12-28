"use client";

import { Moon, Sun } from "lucide-react";
import { useSyncExternalStore } from "react";
import { THEME_KEY } from "@/lib/theme";

const root = () => document.documentElement;
const current = () => (root().getAttribute("data-theme") === "light" ? "light" : "dark");

function subscribe(onChange: () => void) {
  const observer = new MutationObserver(onChange);
  observer.observe(root(), { attributes: true, attributeFilter: ["data-theme"] });
  return () => observer.disconnect();
}

export function ThemeToggle() {
  const theme = useSyncExternalStore(subscribe, current, () => "dark" as const);
  const next = theme === "dark" ? "light" : "dark";
  const Icon = theme === "dark" ? Sun : Moon;

  function change() {
    root().setAttribute("data-theme", next);
    try {
      localStorage.setItem(THEME_KEY, next);
    } catch {
      // Private browsing can block storage. The switch still works for this visit.
    }
  }

  return (
    <button type="button" className="dp-button dp-button--quiet dp-button--icon" aria-label={`Switch to ${next} mode`} onClick={change}>
      <Icon size={20} strokeWidth={1.75} aria-hidden className="dp-icon" />
    </button>
  );
}
