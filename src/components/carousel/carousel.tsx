"use client";

import { motion, AnimatePresence } from "framer-motion";
import { useRef, type ReactNode, type TouchEvent } from "react";
import { cn } from "@/lib/utils";
import { SECTIONS, SECTION_LABELS, type SectionId } from "./use-carousel";

interface CarouselProps {
  activeIndex: number;
  /** 1 when moving forward, -1 when moving back */
  direction: number;
  children: ReactNode[];
  onNext: () => void;
  onPrev: () => void;
}

const SWIPE_DISTANCE = 64;

/** True when the touch started inside something that scrolls sideways itself. */
function startsInHorizontalScroller(target: EventTarget | null) {
  let el = target instanceof HTMLElement ? target : null;
  while (el) {
    if (el.dataset.noSwipe !== undefined) return true;
    if (el.scrollWidth > el.clientWidth + 2) {
      const overflowX = getComputedStyle(el).overflowX;
      if (overflowX === "auto" || overflowX === "scroll") return true;
    }
    el = el.parentElement;
  }
  return false;
}

export function Carousel({
  activeIndex,
  direction,
  children,
  onNext,
  onPrev,
}: CarouselProps) {
  const touch = useRef<{ x: number; y: number; skip: boolean } | null>(null);

  const onTouchStart = (e: TouchEvent) => {
    const t = e.touches[0];
    touch.current = {
      x: t.clientX,
      y: t.clientY,
      skip: startsInHorizontalScroller(e.target),
    };
  };

  const onTouchEnd = (e: TouchEvent) => {
    const start = touch.current;
    touch.current = null;
    if (!start || start.skip) return;
    const t = e.changedTouches[0];
    const dx = t.clientX - start.x;
    const dy = t.clientY - start.y;
    if (Math.abs(dx) < SWIPE_DISTANCE || Math.abs(dx) < Math.abs(dy) * 1.5) {
      return;
    }
    if (dx < 0) onNext();
    else onPrev();
  };

  const label = SECTION_LABELS[SECTIONS[activeIndex]];

  return (
    <div
      className="fixed inset-0 overflow-hidden"
      onTouchStart={onTouchStart}
      onTouchEnd={onTouchEnd}
    >
      {/* Announce slide changes to screen readers */}
      <p className="sr-only" aria-live="polite" aria-atomic="true">
        Slide {activeIndex + 1} of {SECTIONS.length}: {label}
      </p>

      <AnimatePresence mode="wait" initial={false} custom={direction}>
        <motion.div
          key={activeIndex}
          className="absolute inset-0"
          custom={direction}
          variants={{
            enter: (dir: number) => ({ opacity: 0, x: 48 * dir }),
            center: { opacity: 1, x: 0 },
            exit: (dir: number) => ({ opacity: 0, x: -32 * dir }),
          }}
          initial="enter"
          animate="center"
          exit="exit"
          transition={{
            duration: 0.42,
            ease: [0.32, 0.72, 0, 1],
          }}
        >
          {children[activeIndex]}
        </motion.div>
      </AnimatePresence>
    </div>
  );
}

interface SlideProps {
  children: ReactNode;
  className?: string;
  id: SectionId;
}

export function Slide({ children, className, id }: SlideProps) {
  return (
    <section
      id={id}
      aria-roledescription="slide"
      aria-label={SECTION_LABELS[id]}
      className={cn(
        "relative h-dvh w-screen overflow-y-auto overflow-x-hidden pb-32 sm:pb-36",
        className
      )}
    >
      {children}
    </section>
  );
}

interface SlideHeaderProps {
  index: string;
  eyebrow: string;
  title: ReactNode;
  lede?: ReactNode;
  className?: string;
}

/** Shared section heading: mono eyebrow, display title, optional lede. */
export function SlideHeader({
  index,
  eyebrow,
  title,
  lede,
  className,
}: SlideHeaderProps) {
  return (
    <motion.header
      className={className}
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.45, ease: [0.25, 0.1, 0.25, 1] }}
    >
      <p className="flex items-center gap-3 font-mono text-label uppercase tracking-[0.22em] text-subtle">
        <span className="text-accent-color">{index}</span>
        <span className="h-px w-8 bg-border-strong" aria-hidden="true" />
        {eyebrow}
      </p>
      <h2 className="mt-4 text-4xl font-semibold tracking-[-0.03em] sm:text-5xl">
        {title}
      </h2>
      {lede && (
        <p className="mt-3 max-w-xl text-base text-muted-foreground sm:text-lg">
          {lede}
        </p>
      )}
    </motion.header>
  );
}
