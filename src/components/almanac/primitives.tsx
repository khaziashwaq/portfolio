"use client";

import {
  motion,
  useMotionValue,
  useReducedMotion,
  useSpring,
  type HTMLMotionProps,
} from "framer-motion";
import { useRef, type ReactNode } from "react";
import { cn } from "@/lib/utils";

export const ease = [0.16, 1, 0.3, 1] as const;

/** Page container. Left padding on md+ leaves room for the altimeter rail. */
export function Shell({ className, children }: { className?: string; children: ReactNode }) {
  return (
    <div
      className={cn(
        "mx-auto w-full max-w-[1320px] px-5 sm:px-8 md:pl-28 md:pr-10 lg:pl-44 lg:pr-14",
        className
      )}
    >
      {children}
    </div>
  );
}

export function Reveal({
  delay = 0,
  y = 28,
  className,
  children,
  ...rest
}: HTMLMotionProps<"div"> & { delay?: number; y?: number }) {
  return (
    <motion.div
      initial={{ opacity: 0, y }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "0px 0px -80px 0px" }}
      transition={{ duration: 0.9, delay, ease }}
      className={className}
      {...rest}
    >
      {children}
    </motion.div>
  );
}

/**
 * Editorial headline reveal: each line slides up from behind a mask.
 * Pass lines as an array so wrapping is intentional, not accidental.
 * The in-view trigger lives on the unclipped wrapper — observing the masked
 * line itself fails once a long line wraps and sits fully outside its mask.
 */
export function MaskedLines({
  lines,
  as: Tag = "h2",
  className,
  lineClassName,
  delay = 0,
  id,
}: {
  lines: ReactNode[];
  as?: "h1" | "h2" | "h3" | "p";
  className?: string;
  lineClassName?: string;
  delay?: number;
  id?: string;
}) {
  return (
    <Tag className={className} id={id}>
      <motion.span
        className="block"
        initial="hidden"
        whileInView="show"
        viewport={{ once: true, margin: "0px 0px -40px 0px" }}
        transition={{ staggerChildren: 0.08, delayChildren: delay }}
      >
        {lines.map((line, i) => (
          <span key={i} className="block overflow-hidden pb-[0.08em] -mb-[0.08em]">
            <motion.span
              className={cn("block", lineClassName)}
              variants={{ hidden: { y: "110%" }, show: { y: "0%" } }}
              transition={{ duration: 1, ease }}
            >
              {line}
            </motion.span>
          </span>
        ))}
      </motion.span>
    </Tag>
  );
}

/** Pulls its child toward the pointer while hovered (fine pointers only). */
export function Magnetic({
  children,
  strength = 0.35,
  className,
}: {
  children: ReactNode;
  strength?: number;
  className?: string;
}) {
  const ref = useRef<HTMLSpanElement>(null);
  const reduce = useReducedMotion();
  const x = useSpring(useMotionValue(0), { stiffness: 260, damping: 18, mass: 0.4 });
  const y = useSpring(useMotionValue(0), { stiffness: 260, damping: 18, mass: 0.4 });

  return (
    <motion.span
      ref={ref}
      className={cn("inline-flex", className)}
      style={{ x, y }}
      onPointerMove={(e) => {
        if (reduce || e.pointerType !== "mouse" || !ref.current) return;
        const r = ref.current.getBoundingClientRect();
        x.set((e.clientX - (r.left + r.width / 2)) * strength);
        y.set((e.clientY - (r.top + r.height / 2)) * strength);
      }}
      onPointerLeave={() => {
        x.set(0);
        y.set(0);
      }}
    >
      {children}
    </motion.span>
  );
}

/** Running section header, like a publication's folio line. */
export function Folio({
  index,
  label,
  note,
  night = false,
}: {
  index: string;
  label: string;
  note?: string;
  night?: boolean;
}) {
  return (
    <Reveal y={12}>
      <div
        className={cn(
          "flex items-center gap-4 border-t pt-4 font-mono text-[11px] uppercase tracking-[0.2em]",
          night ? "border-white/15 text-fog" : "border-rule-strong text-ink-3"
        )}
      >
        <span className={night ? "text-signal" : "text-signal-deep"}>§ {index}</span>
        <span className={night ? "text-paper" : "text-ink"}>{label}</span>
        {note && <span className="ml-auto hidden sm:block">{note}</span>}
      </div>
    </Reveal>
  );
}

/** Crop/registration mark, the printer's crosshair. */
export function RegMark({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 20 20" className={cn("h-4 w-4", className)} aria-hidden="true">
      <circle cx="10" cy="10" r="4.5" fill="none" stroke="currentColor" strokeWidth="1" />
      <path d="M10 0v20M0 10h20" stroke="currentColor" strokeWidth="1" />
    </svg>
  );
}

/** Small pill/tag used for stacks. */
export function Chip({ children, night = false }: { children: ReactNode; night?: boolean }) {
  return (
    <span
      className={cn(
        "inline-flex items-center rounded-full border px-2.5 py-0.5 font-mono text-[11px]",
        night ? "border-white/20 text-fog" : "border-rule-strong text-ink-2"
      )}
    >
      {children}
    </span>
  );
}
