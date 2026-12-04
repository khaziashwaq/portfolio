"use client";

import { motion } from "framer-motion";
import {
  ChevronLeft,
  ChevronRight,
  Coffee,
  CodeXml,
  Compass,
  Mail,
  Mountain,
  type LucideIcon,
} from "lucide-react";
import {
  SECTIONS,
  SECTION_LABELS,
  type SectionId,
} from "@/components/carousel";
import { cn } from "@/lib/utils";

const ICONS: Record<SectionId, LucideIcon> = {
  philosophy: Compass,
  ascent: Mountain,
  challenges: CodeXml,
  contact: Mail,
  personal: Coffee,
};

interface DockProps {
  activeIndex: number;
  onNavigate: (id: SectionId) => void;
  onNext: () => void;
  onPrev: () => void;
}

const arrowClass =
  "flex h-10 w-9 shrink-0 items-center justify-center rounded-full text-muted-foreground transition-colors duration-200 hover:bg-white/6 hover:text-foreground disabled:pointer-events-none disabled:opacity-30 max-[380px]:hidden";

export function Dock({ activeIndex, onNavigate, onNext, onPrev }: DockProps) {
  return (
    <nav
      className="fixed bottom-[max(1rem,env(safe-area-inset-bottom))] left-1/2 z-50 -translate-x-1/2 sm:bottom-6"
      aria-label="Slides"
    >
      <div className="flex items-center gap-0.5 rounded-full border border-border-strong bg-[#111114]/80 p-1 shadow-[0_12px_40px_rgba(0,0,0,0.55)] backdrop-blur-xl">
        <button
          type="button"
          onClick={onPrev}
          disabled={activeIndex === 0}
          className={arrowClass}
          aria-label="Previous slide"
        >
          <ChevronLeft className="h-4 w-4" aria-hidden="true" />
        </button>

        <ul className="flex items-center gap-0.5">
          {SECTIONS.map((id, index) => {
            const isActive = index === activeIndex;
            const Icon = ICONS[id];
            return (
              <li key={id}>
                <button
                  type="button"
                  onClick={() => onNavigate(id)}
                  className={cn(
                    "relative flex h-10 min-w-10 items-center justify-center gap-2 rounded-full px-3 text-sm font-medium transition-colors duration-200",
                    isActive
                      ? "text-foreground"
                      : "text-muted-foreground hover:text-foreground"
                  )}
                  aria-current={isActive ? "true" : undefined}
                  aria-label={SECTION_LABELS[id]}
                >
                  {isActive && (
                    <motion.span
                      layoutId="dock-active"
                      className="absolute inset-0 rounded-full bg-white/9 ring-1 ring-inset ring-white/6"
                      transition={{ type: "spring", stiffness: 420, damping: 34 }}
                      aria-hidden="true"
                    />
                  )}
                  <Icon
                    className={cn(
                      "relative h-4 w-4 shrink-0 transition-colors",
                      isActive && "text-accent-color"
                    )}
                    aria-hidden="true"
                  />
                  <span
                    className={cn(
                      "relative whitespace-nowrap",
                      isActive ? "inline" : "hidden lg:inline"
                    )}
                  >
                    {SECTION_LABELS[id]}
                  </span>
                </button>
              </li>
            );
          })}
        </ul>

        <button
          type="button"
          onClick={onNext}
          disabled={activeIndex === SECTIONS.length - 1}
          className={arrowClass}
          aria-label="Next slide"
        >
          <ChevronRight className="h-4 w-4" aria-hidden="true" />
        </button>
      </div>

      <p className="mt-2 hidden text-center font-mono text-label text-subtle lg:block">
        <kbd className="font-mono">←</kbd> <kbd className="font-mono">→</kbd>{" "}
        to navigate · {String(activeIndex + 1).padStart(2, "0")} /{" "}
        {String(SECTIONS.length).padStart(2, "0")}
      </p>
    </nav>
  );
}
