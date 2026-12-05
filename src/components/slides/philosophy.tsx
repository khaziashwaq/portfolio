"use client";

import { useState, useEffect, useCallback } from "react";
import { motion, AnimatePresence, useReducedMotion } from "framer-motion";
import {
  ArrowRight,
  ArrowUpRightIcon,
  Pause,
  Play,
  StepForward,
} from "lucide-react";
import Image from "next/image";
import { Slide } from "@/components/carousel";

const ease = [0.25, 0.1, 0.25, 1] as const;

const pillars = [
  {
    number: "01",
    title: "Pragmatism",
    text: "I believe in pragmatic engineering: do it right, but also do it before the coffee gets cold.",
  },
  {
    number: "02",
    title: "Distillation",
    text: "I believe engineering is about removing unnecessary complexity to reveal the core of a problem and its solution.",
  },
  {
    number: "03",
    title: "End user centricity",
    text: "I care about reducing friction for users because frustration shouldn't be part of UX.",
  },
  {
    number: "04",
    title: "Intellectual humility",
    text: "I enjoy learning from people smarter than me and thankfully, the tech industry makes that very easy.",
  },
];

const nietzscheQuotes = [
  "He who has a why to live can bear almost any how.",
  "Without music, life would be a mistake.",
  "That which does not kill us makes us stronger.",
  "You must have chaos within you to give birth to a dancing star.",
  "The individual has always had to struggle to keep from being overwhelmed by the tribe.",
  "There are no facts, only interpretations.",
  "To live is to suffer, to survive is to find some meaning in the suffering.",
  "The snake which cannot cast its skin has to die.",
  "In heaven, all the interesting people are missing.",
  "Whoever fights monsters should see to it that in the process he does not become a monster.",
  "When you gaze long into an abyss, the abyss also gazes into you.",
  "The higher we soar, the smaller we appear to those who cannot fly.",
  "It is not a lack of love, but a lack of friendship that makes unhappy marriages.",
  "Man is something that shall be overcome.",
];

const iconButton =
  "flex h-8 w-8 items-center justify-center rounded-md text-subtle transition-colors duration-200 hover:bg-white/6 hover:text-foreground";

function QuoteRotator() {
  const prefersReducedMotion = useReducedMotion();
  const [index, setIndex] = useState(0);
  const [paused, setPaused] = useState(false);
  const [hovered, setHovered] = useState(false);

  const autoplay = !prefersReducedMotion && !paused && !hovered;

  const next = useCallback(() => {
    setIndex((i) => (i + 1) % nietzscheQuotes.length);
  }, []);

  useEffect(() => {
    if (!autoplay) return;
    const timer = setInterval(next, 8000);
    return () => clearInterval(timer);
  }, [autoplay, next]);

  return (
    <motion.figure
      className="mt-8 flex max-w-xl items-start gap-4 border-l-2 border-accent-strong/60 pl-4"
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      onFocus={() => setHovered(true)}
      onBlur={() => setHovered(false)}
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ delay: 0.5, duration: 0.5, ease }}
    >
      <div className="relative min-h-[4.5rem] flex-1">
        <AnimatePresence mode="wait" initial={false}>
          <motion.blockquote
            key={index}
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -6 }}
            transition={{ duration: 0.3, ease }}
          >
            <p className="font-display text-base italic leading-relaxed text-muted-foreground sm:text-lg">
              &ldquo;{nietzscheQuotes[index]}&rdquo;
            </p>
          </motion.blockquote>
        </AnimatePresence>
        <figcaption className="mt-1.5 font-mono text-label uppercase tracking-[0.18em] text-subtle">
          Friedrich Nietzsche
        </figcaption>
      </div>
      <div className="flex shrink-0 gap-1">
        {!prefersReducedMotion && (
          <button
            type="button"
            className={iconButton}
            onClick={() => setPaused((p) => !p)}
            aria-label={
              paused ? "Resume quote rotation" : "Pause quote rotation"
            }
            aria-pressed={paused}
          >
            {paused ? (
              <Play className="h-3.5 w-3.5" aria-hidden="true" />
            ) : (
              <Pause className="h-3.5 w-3.5" aria-hidden="true" />
            )}
          </button>
        )}
        <button
          type="button"
          className={iconButton}
          onClick={next}
          aria-label="Next quote"
        >
          <StepForward className="h-3.5 w-3.5" aria-hidden="true" />
        </button>
      </div>
    </motion.figure>
  );
}

function Portrait({ className }: { className?: string }) {
  return (
    <figure className={className}>
      <div className="relative aspect-square w-full overflow-hidden rounded-md border border-border-strong bg-[#ececec]">
        <Image
          src="/me.svg"
          alt="Illustrated portrait of Ashwaq Khazi"
          fill
          className="object-cover"
          sizes="(min-width: 1024px) 360px, 112px"
          priority
        />
      </div>
      {/* Registration marks */}
      <span
        className="pointer-events-none absolute -left-2 -top-2 h-4 w-4 border-l border-t border-accent-color/70"
        aria-hidden="true"
      />
      <span
        className="pointer-events-none absolute -bottom-2 -right-2 h-4 w-4 border-b border-r border-accent-color/70"
        aria-hidden="true"
      />
    </figure>
  );
}

export function PhilosophySlide() {
  return (
    <Slide id="philosophy">
      <div
        className="grid-bg pointer-events-none absolute inset-0"
        aria-hidden="true"
      />

      <div className="relative mx-auto flex min-h-full w-full max-w-6xl flex-col justify-center px-6 pt-12 sm:px-12 sm:pt-16 lg:px-16">
        <div className="grid items-center gap-10 lg:grid-cols-12 lg:gap-12">
          {/* Intro */}
          <motion.div
            className="lg:col-span-7"
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.55, ease }}
          >
            <div className="flex items-center gap-4">
              <Portrait className="relative w-20 shrink-0 lg:hidden" />
              <p className="flex items-center gap-3 font-mono text-label uppercase tracking-[0.22em] text-subtle">
                <span className="text-accent-color">01</span>
                <span
                  className="h-px w-8 bg-border-strong"
                  aria-hidden="true"
                />
                Philosophy
              </p>
            </div>

            <p className="mt-6 font-display text-[clamp(3rem,9vw,6.5rem)] font-semibold leading-[0.92] tracking-[-0.045em]">
              Ashwaq
              <br />
              <span className="text-muted-foreground">Khazi</span>
              <span className="text-accent-color">.</span>
            </p>

            <p className="mt-5 inline-flex items-center gap-2 rounded-full border border-border px-3 py-1 font-mono text-label text-muted-foreground">
              <span className="relative flex h-2 w-2" aria-hidden="true">
                <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-accent-strong opacity-60" />
                <span className="relative inline-flex h-2 w-2 rounded-full bg-accent-strong" />
              </span>
              Software Engineer · Inspera
            </p>

            <p className="mt-5 max-w-xl text-base leading-relaxed text-muted-foreground sm:text-lg">
              I build software at Inspera. Previously, I worked on APIs powering
              operations at HSBC. I enjoy solving messy problems, designing
              systems, and using software to make things{" "}
              <span className="text-foreground">simpler and faster</span>.
            </p>

            <div className="mt-7 flex flex-wrap items-center gap-3">
              <a
                href="#challenges"
                className="group inline-flex h-11 items-center gap-2 rounded-md bg-foreground px-5 text-sm font-semibold text-background transition-colors duration-200 hover:bg-white/85"
              >
                See Dogear, my latest build
                <ArrowRight
                  className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-0.5"
                  aria-hidden="true"
                />
              </a>
              <a
                href="https://drive.google.com/file/d/1SlSehm77ObEBCqcJt1Dgxvjfk5JXC3Sb/view?usp=sharing"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex h-11 items-center rounded-md border border-border-strong px-5 text-sm font-semibold text-foreground transition-colors duration-200 hover:bg-white/5"
              >
                Resume
                <ArrowUpRightIcon
                  className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-0.5"
                  aria-hidden="true"
                />
              </a>
            </div>

            <QuoteRotator />
          </motion.div>

          {/* Portrait */}
          <motion.div
            className="hidden lg:col-span-5 lg:block"
            initial={{ opacity: 0, scale: 0.97 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.6, delay: 0.15, ease }}
          >
            <Portrait className="relative ml-auto max-w-[360px]" />
            <p className="mt-4 ml-auto max-w-[360px] font-mono text-label uppercase tracking-[0.18em] text-subtle">
              Fig. 01 — The engineer, mid-ascent
            </p>
          </motion.div>
        </div>

        {/* Pillars */}
        <h2 className="sr-only">Engineering principles</h2>
        <ol className="mt-12 grid gap-x-8 gap-y-6 sm:grid-cols-2 lg:mt-14 lg:grid-cols-4">
          {pillars.map((p, i) => (
            <motion.li
              key={p.number}
              className="group relative border-t border-border-strong pt-4"
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.4, delay: 0.3 + i * 0.07, ease }}
            >
              <span
                className="absolute -top-px left-0 h-px w-full origin-left scale-x-0 bg-accent-strong transition-transform duration-300 group-hover:scale-x-100"
                aria-hidden="true"
              />
              <p className="font-mono text-label text-accent-color">
                {p.number}
              </p>
              <h3 className="mt-2 text-lg font-semibold tracking-tight">
                {p.title}
              </h3>
              <p className="mt-1.5 text-sm leading-relaxed text-muted-foreground">
                {p.text}
              </p>
            </motion.li>
          ))}
        </ol>
      </div>
    </Slide>
  );
}
