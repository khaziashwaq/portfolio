"use client";

import { useEffect, useRef } from "react";
import { ArrowUp } from "lucide-react";

/**
 * "Back to top", stuck to the bottom-right corner of the screen. It appears
 * once the hero has scrolled away, and rides up over the footer's status bar
 * instead of covering it. Hidden (and out of the tab order) until then.
 */
export function BackToTop() {
  const ref = useRef<HTMLAnchorElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const bar = document.querySelector<HTMLElement>("[data-status-bar]");
    let frame = 0;

    const update = () => {
      frame = 0;
      el.dataset.shown = String(window.scrollY > window.innerHeight * 0.75);
      const overlap = bar ? Math.max(0, window.innerHeight - bar.getBoundingClientRect().top) : 0;
      el.style.setProperty("--lift", `${overlap}px`);
    };
    const schedule = () => {
      if (!frame) frame = requestAnimationFrame(update);
    };

    update();
    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", schedule);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", schedule);
    };
  }, []);

  return (
    <a
      ref={ref}
      href="#top"
      data-shown="false"
      className="swatch-hover fixed bottom-[calc(1.25rem+var(--lift,0px))] right-5 z-40 inline-flex min-h-11 min-w-11 items-center justify-center gap-1.5 rounded-[4px] border-[1.5px] border-ink bg-card px-3 font-mono text-[11px] font-medium uppercase tracking-[0.08em] text-ink no-underline shadow-paper transition-[opacity,translate,visibility,background-color] duration-200 hover:bg-hazard data-[shown=false]:invisible data-[shown=false]:translate-y-2 data-[shown=false]:opacity-0 motion-reduce:transition-none"
    >
      <ArrowUp className="size-4 shrink-0" aria-hidden="true" />
      <span className="sr-only sm:not-sr-only">Back to top</span>
    </a>
  );
}
