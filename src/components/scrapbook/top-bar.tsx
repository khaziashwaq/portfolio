"use client";

import { useEffect, useState } from "react";
import { Download } from "lucide-react";
import { cn } from "@/lib/utils";
import { CommandMenuButton } from "./command-palette";
import { ThemeToggle } from "./theme-toggle";

/**
 * `short` is what fits five tabs beside the CV button on a 360px phone, and
 * beside the name and command menu up to xl, where the full labels fit.
 */
const LINKS = [
  { id: "work", label: "Field work", short: "Work" },
  { id: "experience", label: "Deployments", short: "Roles" },
  { id: "stack", label: "Toolkit", short: "Kit" },
  { id: "off-duty", label: "Off duty", short: "Life" },
  { id: "contact", label: "Contact", short: "Mail" },
] as const;

type SectionId = (typeof LINKS)[number]["id"];

/** Marks the section currently under the top third of the viewport. */
function useActiveSection() {
  const [active, setActive] = useState<SectionId | null>(null);

  useEffect(() => {
    const sections = LINKS.map(({ id }) => document.getElementById(id)).filter(
      (el): el is HTMLElement => el !== null,
    );
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) setActive(entry.target.id as SectionId);
        }
      },
      { rootMargin: "-30% 0px -65% 0px" },
    );
    sections.forEach((s) => observer.observe(s));

    // Above the first section nothing is active. Same line as the observer's
    // band bottom (35%), or a scroll that settles between the two would clear
    // a section the observer has just marked and never mark it again.
    const onScroll = () => {
      const first = sections[0];
      if (
        first &&
        first.getBoundingClientRect().top > window.innerHeight * 0.35
      ) {
        setActive(null);
      }
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      observer.disconnect();
      window.removeEventListener("scroll", onScroll);
    };
  }, []);

  return active;
}

export function TopBar() {
  const active = useActiveSection();

  return (
    <header className="sticky top-0 z-50 border-b-[1.5px] border-ink bg-paper">
      <div className="mx-auto flex h-14 w-full max-w-6xl items-stretch gap-1.5 px-5 sm:gap-6 sm:px-8">
        <a
          href="#top"
          className="brand-select hidden items-center gap-2 self-center no-underline md:inline-flex"
        >
          <span className="relative font-display text-2xl font-extrabold uppercase leading-none tracking-wide">
            Ashwaq
            {/* Figma-style text selection, shown on hover and keyboard focus. Decorative. */}
            <span aria-hidden="true" className="selection-box">
              <span className="selection-handle" />
              <span className="selection-handle" />
              <span className="selection-handle" />
              <span className="selection-handle" />
              <span className="selection-tag">TEXT · A · top-bar.tsx</span>
            </span>
          </span>
          <span className="rounded-[3px] border-[1.5px] border-ink px-1.5 py-0.5 font-mono text-[10px] font-semibold uppercase leading-none tracking-[0.1em]">
            FDE
          </span>
          <span className="sr-only"> Khazi — back to top</span>
        </a>

        {/* Editor tabs, as in VS Code: the open one has an accent line and joins the page. */}
        <nav
          aria-label="Sections"
          className="-mb-[1.5px] min-w-0 flex-1 self-end overflow-x-auto"
        >
          <ul className="flex w-max items-end">
            {LINKS.map(({ id, label, short }) => {
              const current = active === id;
              return (
                <li key={id}>
                  <a
                    href={`#${id}`}
                    aria-current={current ? "location" : undefined}
                    className={cn(
                      "relative flex h-10 items-center border-x-[1.5px] px-1.5 font-mono text-[11px] font-semibold uppercase tracking-[0.04em] no-underline sm:px-2 sm:tracking-[0.06em] lg:px-4",
                      current
                        ? "border-ink bg-paper text-ink before:absolute before:inset-x-0 before:top-0 before:h-[3px] before:bg-hazard"
                        : "border-transparent text-ink-3 hover:text-ink",
                    )}
                  >
                    <span className="xl:hidden">{short}</span>
                    <span className="hidden xl:inline">{label}</span>
                  </a>
                </li>
              );
            })}
          </ul>
        </nav>

        <div className="flex shrink-0 items-center gap-1.5 self-center sm:gap-2">
          <CommandMenuButton />
          <ThemeToggle />
          <a
            href="/Ashwaq_Khazi.pdf"
            download
            className="inline-flex min-h-8 shrink-0 items-center gap-1.5 rounded-[4px] border-[1.5px] border-ink bg-ink px-2.5 font-mono text-[11px] font-medium uppercase sm:px-3 tracking-[0.08em] text-paper no-underline transition-colors hover:bg-ink-2"
          >
            <Download className="size-3.5" aria-hidden="true" />
            <span className="sm:hidden">CV</span>
            <span className="hidden sm:inline">Résumé</span>
            <span className="sr-only"> (PDF)</span>
          </a>
        </div>
      </div>
    </header>
  );
}
