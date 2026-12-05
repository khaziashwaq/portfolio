"use client";

import { useEffect, useRef, useState } from "react";
import {
  AnimatePresence,
  motion,
  useMotionValueEvent,
  useScroll,
  useSpring,
} from "framer-motion";
import { cn } from "@/lib/utils";
import { ease } from "./primitives";

export const NAV = [
  { id: "top", label: "Index" },
  { id: "skills", label: "Skills" },
  { id: "ascent", label: "Ascent" },
  { id: "work", label: "Work" },
  { id: "off-clock", label: "Off-clock" },
  { id: "contact", label: "Contact" },
] as const;

const NIGHT = new Set(["work"]);
const SUMMIT = 2200;

function useActiveSection() {
  const [active, setActive] = useState<string>(NAV[0].id);
  useEffect(() => {
    const els = NAV.map((n) => document.getElementById(n.id)).filter(
      (el): el is HTMLElement => !!el
    );
    const io = new IntersectionObserver(
      (entries) => entries.forEach((e) => e.isIntersecting && setActive(e.target.id)),
      { rootMargin: "-48% 0px -48% 0px" }
    );
    els.forEach((el) => io.observe(el));
    return () => io.disconnect();
  }, []);
  return active;
}

function useAltitude() {
  const { scrollYProgress } = useScroll();
  const smooth = useSpring(scrollYProgress, { stiffness: 140, damping: 26, restDelta: 0.0005 });
  const [alt, setAlt] = useState(0);
  useMotionValueEvent(smooth, "change", (v) => setAlt(Math.round((v * SUMMIT) / 10) * 10));
  return { alt, progress: smooth };
}

function go(id: string) {
  const el = document.getElementById(id);
  if (!el) return;
  const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  el.scrollIntoView({ behavior: reduce ? "auto" : "smooth", block: "start" });
  history.replaceState(null, "", id === "top" ? location.pathname : `#${id}`);
}

/** Desktop/tablet: vertical altimeter rail pinned to the left edge. */
function SideRail({ active }: { active: string }) {
  const { alt, progress } = useAltitude();
  const night = NIGHT.has(active);

  return (
    <nav
      aria-label="Sections"
      className={cn(
        "fixed left-0 top-0 z-50 hidden h-dvh w-24 flex-col justify-between py-7 pl-6 transition-colors duration-500 md:flex lg:w-40 lg:pl-8",
        night ? "text-paper" : "text-ink"
      )}
    >
      <a
        href="#top"
        onClick={(e) => {
          e.preventDefault();
          go("top");
        }}
        className="font-display text-xl leading-none tracking-tight"
        style={{ fontVariationSettings: '"wdth" 75, "wght" 800' }}
        aria-label="Back to top"
      >
        AK<span className={night ? "text-signal" : "text-signal-deep"}>.</span>
      </a>

      <div className="relative">
        <div
          aria-hidden="true"
          className={cn("absolute bottom-2 left-[5px] top-2 w-px", night ? "bg-white/15" : "bg-rule-strong")}
        >
          <motion.div className="h-full w-full origin-top bg-signal" style={{ scaleY: progress }} />
        </div>
        <ul className="relative flex flex-col gap-1.5">
          {NAV.map((n, i) => {
            const isActive = active === n.id;
            return (
              <li key={n.id}>
                <a
                  href={`#${n.id}`}
                  onClick={(e) => {
                    e.preventDefault();
                    go(n.id);
                  }}
                  aria-current={isActive ? "true" : undefined}
                  className="group flex min-h-8 items-center gap-3"
                >
                  <span className="relative flex h-[11px] w-[11px] items-center justify-center">
                    {isActive && (
                      <motion.span
                        layoutId="rail-dot"
                        className="absolute inset-0 rounded-full border border-signal"
                        transition={{ type: "spring", stiffness: 420, damping: 32 }}
                      />
                    )}
                    <span
                      className={cn(
                        "h-[5px] w-[5px] rounded-full transition-colors",
                        isActive ? "bg-signal" : night ? "bg-white/40" : "bg-ink/35 group-hover:bg-ink"
                      )}
                    />
                  </span>
                  <span
                    className={cn(
                      "font-mono text-[10px] uppercase tracking-[0.16em] transition-opacity",
                      isActive ? "opacity-100" : "opacity-60 group-hover:opacity-100"
                    )}
                  >
                    {String(i).padStart(2, "0")}
                    <span className="hidden lg:inline"> {n.label}</span>
                    <span className="sr-only lg:hidden"> {n.label}</span>
                  </span>
                </a>
              </li>
            );
          })}
        </ul>
      </div>

      <div className="font-mono text-[10px] uppercase tracking-[0.16em]" aria-hidden="true">
        <p className="opacity-60">Alt.</p>
        <p className="mt-1 text-sm tabular-nums tracking-normal">
          {String(alt).padStart(4, "0")}
          <span className="opacity-60"> m</span>
        </p>
      </div>
    </nav>
  );
}

/** Phones: slim altimeter bar + full-screen index. */
function MobileNav({ active }: { active: string }) {
  const { alt } = useAltitude();
  const [open, setOpen] = useState(false);
  const firstLink = useRef<HTMLAnchorElement>(null);
  const toggle = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!open) return;
    const toggleEl = toggle.current;
    firstLink.current?.focus();
    document.body.style.overflow = "hidden";
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = "";
      window.removeEventListener("keydown", onKey);
      toggleEl?.focus();
    };
  }, [open]);

  const current = NAV.find((n) => n.id === active)?.label ?? "Index";

  return (
    <div className="md:hidden">
      <div className="fixed inset-x-3 bottom-3 z-50 flex items-center justify-between rounded-full border border-rule-strong bg-paper/85 py-1.5 pl-5 pr-1.5 backdrop-blur-md">
        <p className="font-mono text-[11px] uppercase tracking-[0.16em] text-ink-2" aria-hidden="true">
          <span className="tabular-nums text-ink">{String(alt).padStart(4, "0")} m</span>
          <span className="mx-2">·</span>
          {current}
        </p>
        <button
          ref={toggle}
          type="button"
          onClick={() => setOpen(true)}
          aria-expanded={open}
          aria-controls="mobile-index"
          className="min-h-10 rounded-full bg-ink px-5 font-mono text-[11px] uppercase tracking-[0.16em] text-paper"
        >
          Menu
        </button>
      </div>

      <AnimatePresence>
        {open && (
          <motion.nav
            id="mobile-index"
            aria-label="Sections"
            className="fixed inset-0 z-[60] flex flex-col bg-ink p-6 text-paper"
            initial={{ clipPath: "inset(100% 0 0 0)" }}
            animate={{ clipPath: "inset(0% 0 0 0)" }}
            exit={{ clipPath: "inset(0 0 100% 0)" }}
            transition={{ duration: 0.6, ease }}
          >
            <div className="flex items-center justify-between font-mono text-[11px] uppercase tracking-[0.2em] text-fog">
              <span>Index</span>
              <button
                type="button"
                onClick={() => setOpen(false)}
                className="min-h-10 rounded-full border border-white/25 px-5 text-paper"
              >
                Close
              </button>
            </div>
            <ul className="mt-auto space-y-1">
              {NAV.map((n, i) => (
                <li key={n.id}>
                  <a
                    ref={i === 0 ? firstLink : undefined}
                    href={`#${n.id}`}
                    onClick={(e) => {
                      e.preventDefault();
                      setOpen(false);
                      setTimeout(() => go(n.id), 50);
                    }}
                    className="flex items-baseline gap-4 py-1"
                  >
                    <span className="font-mono text-xs text-signal">{String(i).padStart(2, "0")}</span>
                    <span
                      className="font-display text-5xl uppercase leading-none"
                      style={{ fontVariationSettings: '"wdth" 75, "wght" 800' }}
                    >
                      {n.label}
                    </span>
                  </a>
                </li>
              ))}
            </ul>
          </motion.nav>
        )}
      </AnimatePresence>
    </div>
  );
}

export function Rail() {
  const active = useActiveSection();
  return (
    <>
      <SideRail active={active} />
      <MobileNav active={active} />
    </>
  );
}
