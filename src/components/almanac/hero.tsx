"use client";

import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { ArrowDownRight } from "lucide-react";
import { person } from "@/content/site";
import { AnimatedPortrait } from "./animated-portrait";
import { ContourField } from "./contour-field";
import { KineticName } from "./kinetic-name";
import { RegMark, Shell, ease } from "./primitives";

/** Entrance waits for the intro curtain on first visit. */
export function useIntroDelay() {
  // Read directly (not via a hydration-safe hook): the delay never reaches the
  // DOM, and the first client render must already know it, or animations
  // start with the long first-visit delay.
  const seen =
    typeof document !== "undefined" &&
    document.documentElement.classList.contains("intro-seen");
  return seen ? 0.1 : 1.45;
}

export function LocalTime() {
  const [time, setTime] = useState<string | null>(null);
  useEffect(() => {
    const fmt = new Intl.DateTimeFormat("en-GB", {
      hour: "2-digit",
      minute: "2-digit",
      timeZone: person.timeZone,
    });
    const update = () => setTime(fmt.format(new Date()));
    update();
    const t = setInterval(update, 15_000);
    return () => clearInterval(t);
  }, []);
  return <span className="tabular-nums">{time ?? "--:--"}</span>;
}

export function Hero() {
  const d = useIntroDelay();

  return (
    <section
      id="top"
      aria-labelledby="hero-name"
      className="relative overflow-hidden"
    >
      {/* Live terrain */}
      <div className="absolute inset-0">
        <ContourField className="absolute inset-0" />
        <div className="pointer-events-none absolute inset-x-0 bottom-0 h-40 bg-gradient-to-b from-transparent to-paper" />
      </div>

      <Shell className="relative flex min-h-dvh flex-col pb-24 pt-6 md:pb-10">
        {/* Masthead */}
        <motion.header
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.8, delay: d }}
          className="grid grid-cols-2 items-center gap-4 border-b border-rule-strong pb-3 font-mono text-[11px] uppercase tracking-[0.18em] text-ink-2 sm:grid-cols-3"
        >
          <p className="text-ink">
            The Ascent Almanac <span className="text-ink-3">— Vol. 01</span>
          </p>
          <p className="hidden text-center sm:block">
            Software engineer · {person.company}
          </p>
          <p className="flex items-center justify-end gap-2">
            <span className="relative flex h-2 w-2" aria-hidden="true">
              <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-signal opacity-70" />
              <span className="relative inline-flex h-2 w-2 rounded-full bg-signal" />
            </span>
            <span>
              <span className="hidden sm:inline">{person.location} · </span>
              <LocalTime /> IST
            </span>
          </p>
        </motion.header>

        <div
          className="mt-3 flex justify-between text-ink-3"
          aria-hidden="true"
        >
          <RegMark />
          <RegMark className="hidden sm:block" />
          <RegMark />
        </div>

        {/* Cover: portrait · caption */}
        <div className="relative grid flex-1 items-end gap-8 pt-8 lg:grid-cols-12 lg:gap-6">

          <div className="relative z-10 flex justify-center lg:col-span-6 lg:col-start-4">
            <AnimatedPortrait delay={d + 0.2} />
          </div>

          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.8, delay: d + 0.5 }}
            className="relative z-30 hidden text-right font-mono text-[11px] uppercase leading-relaxed tracking-[0.16em] text-ink-2 lg:col-span-3 lg:block lg:pb-[7vw]"
          >
            <p className="text-ink">Fig. 00</p>
            <p>The author, somewhere between</p>
            <p>a deploy and a summit.</p>
            <p className="mt-6 flex items-center justify-end gap-2 text-ink-3">
              Move your cursor — raise a summit
              <span
                className="inline-block h-px w-6 bg-signal"
                aria-hidden="true"
              />
            </p>
          </motion.div>
        </div>

        {/* The name — sits in front of the portrait, tucking its lower edge away */}
        <motion.div
          initial={{ opacity: 0, y: 40 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 1.1, delay: d + 0.15, ease }}
          className="relative z-20 -mt-[11vw] sm:-mt-[6vw] lg:-mt-[5vw]"
        >
          <h1
            id="hero-name"
            className="[paint-order:stroke_fill] [-webkit-text-stroke:0.07em_var(--paper)]"
          >
            <span className="sr-only">{person.name}, software engineer</span>
            <KineticName text="Ashwaq Khazi" />
          </h1>
        </motion.div>

        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.8, delay: d + 0.6 }}
          className="mt-4 flex items-center justify-between border-t border-rule-strong pt-3 font-mono text-[11px] uppercase tracking-[0.18em] text-ink-2"
        >
          <a href="#skills" className="group inline-flex items-center gap-2">
            Scroll to begin the ascent
            <ArrowDownRight
              className="h-3.5 w-3.5 transition-transform group-hover:translate-y-0.5"
              aria-hidden="true"
            />
          </a>
          <span className="hidden sm:block">Elev. 0000 m — Base</span>
        </motion.div>
      </Shell>
    </section>
  );
}
