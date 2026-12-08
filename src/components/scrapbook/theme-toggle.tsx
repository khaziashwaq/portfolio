"use client";

import { useSyncExternalStore } from "react";
import { Moon, Sun } from "lucide-react";

export type Theme = "light" | "dark";

/** localStorage key; the pre-paint script in app/layout.tsx reads the same key. */
export const THEME_KEY = "theme";
const CHANGE = "themechange";

function subscribe(onChange: () => void) {
  // Keep other open tabs in step.
  const onStorage = (e: StorageEvent) => {
    if (e.key !== THEME_KEY || (e.newValue !== "light" && e.newValue !== "dark")) return;
    document.documentElement.dataset.theme = e.newValue;
    onChange();
  };
  window.addEventListener(CHANGE, onChange);
  window.addEventListener("storage", onStorage);
  return () => {
    window.removeEventListener(CHANGE, onChange);
    window.removeEventListener("storage", onStorage);
  };
}

const current = (): Theme =>
  document.documentElement.dataset.theme === "light" ? "light" : "dark";

/** The theme currently on the page (client only). */
export const readTheme = current;

/** Switch theme, remember it, and tell every listener (the toggle, the portrait). */
export function applyTheme(next: Theme) {
  document.documentElement.dataset.theme = next;
  try {
    localStorage.setItem(THEME_KEY, next);
  } catch {
    // Private mode or storage disabled: the switch still works for this visit.
  }
  window.dispatchEvent(new Event(CHANGE));
}

/** Dark is the default; the server renders it, so that is the server snapshot too. */
const serverTheme = (): Theme => "dark";

export function ThemeToggle() {
  const theme = useSyncExternalStore(subscribe, current, serverTheme);
  const dark = theme === "dark";

  function toggle() {
    applyTheme(dark ? "light" : "dark");
  }

  return (
    <button
      type="button"
      onClick={toggle}
      aria-pressed={dark}
      title={dark ? "Switch to light mode" : "Switch to dark mode"}
      className="inline-flex size-8 shrink-0 items-center justify-center rounded-[4px] border-[1.5px] border-ink bg-card text-ink transition-colors hover:bg-hazard swatch-hover"
    >
      {dark ? (
        <Moon className="size-4" aria-hidden="true" />
      ) : (
        <Sun className="size-4" aria-hidden="true" />
      )}
      <span className="sr-only">Dark mode</span>
    </button>
  );
}
