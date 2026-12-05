"use client";

import { useRef } from "react";
import { motion, useScroll, useTransform } from "framer-motion";
import { ArrowUpRight } from "lucide-react";
import { projects, type Project } from "@/content/site";
import { cn } from "@/lib/utils";
import {
  Chip,
  Folio,
  Magnetic,
  MaskedLines,
  Reveal,
  Shell,
  ease,
} from "./primitives";
import { Preview, PREVIEW_CURSOR } from "./previews";

/** GitHub mark (lucide 1.x dropped brand icons). Path from Simple Icons, CC0. */
function GithubMark({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      className={className}
      fill="currentColor"
      aria-hidden="true"
    >
      <path d="M12 .297c-6.63 0-12 5.373-12 12 0 5.303 3.438 9.8 8.205 11.385.6.113.82-.258.82-.577 0-.285-.01-1.04-.015-2.04-3.338.724-4.042-1.61-4.042-1.61C4.422 18.07 3.633 17.7 3.633 17.7c-1.087-.744.084-.729.084-.729 1.205.084 1.838 1.236 1.838 1.236 1.07 1.835 2.809 1.305 3.495.998.108-.776.417-1.305.76-1.605-2.665-.3-5.466-1.332-5.466-5.93 0-1.31.465-2.38 1.235-3.22-.135-.303-.54-1.523.105-3.176 0 0 1.005-.322 3.3 1.23.96-.267 1.98-.399 3-.405 1.02.006 2.04.138 3 .405 2.28-1.552 3.285-1.23 3.285-1.23.645 1.653.24 2.873.12 3.176.765.84 1.23 1.91 1.23 3.22 0 4.61-2.805 5.625-5.475 5.92.42.36.81 1.096.81 2.22 0 1.606-.015 2.896-.015 3.286 0 .315.21.69.825.57C20.565 22.092 24 17.592 24 12.297c0-6.627-5.373-12-12-12" />
    </svg>
  );
}

function ProjectSpread({ p, i }: { p: Project; i: number }) {
  const ref = useRef<HTMLElement>(null);
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ["start end", "end start"],
  });
  const lift = useTransform(scrollYProgress, [0, 1], [24, -24]);
  const flip = i % 2 === 1;

  return (
    <article
      ref={ref}
      aria-labelledby={`p-${p.slug}`}
      className="grid items-center gap-10 py-12 sm:py-16 lg:grid-cols-12 lg:gap-12"
    >
      {/* Preview */}
      <motion.div
        className={cn("relative lg:col-span-6", flip && "lg:order-2")}
        style={{ y: lift }}
      >
        <motion.div
          data-cursor={PREVIEW_CURSOR[p.slug]}
          className="relative aspect-[3/2] overflow-hidden rounded-[3px] border border-white/10"
          initial={{ clipPath: "inset(18% 12% 18% 12%)", opacity: 0.2 }}
          whileInView={{ clipPath: "inset(0% 0% 0% 0%)", opacity: 1 }}
          viewport={{ once: true, margin: "0px 0px -15% 0px" }}
          transition={{ duration: 1.2, ease }}
        >
          <Preview kind={p.slug} />
          <span className="pointer-events-none absolute right-3 top-3 rounded-full bg-ink/80 px-2.5 py-1 font-mono text-[9px] uppercase tracking-[0.16em] text-fog backdrop-blur">
            Sketch · not a screenshot
          </span>
        </motion.div>
        <p className="mt-3 flex justify-between font-mono text-[10px] uppercase tracking-[0.16em] text-fog">
          <span>
            Fig. {String(i + 1).padStart(2, "0")} — {p.name}
          </span>
          <span>{p.role}</span>
        </p>
      </motion.div>

      {/* Story */}
      <div
        className={cn(
          "flex flex-col lg:col-span-6",
          flip ? "lg:order-1 lg:pr-6" : "lg:pl-6",
        )}
      >
        <Reveal y={16}>
          <p className="font-mono text-[11px] uppercase tracking-[0.2em] text-signal">
            Route {String(i + 1).padStart(2, "0")} /{" "}
            {String(projects.length).padStart(2, "0")}
          </p>
        </Reveal>
        <MaskedLines
          as="h3"
          id={`p-${p.slug}`}
          className="mt-4 font-display text-[clamp(3.25rem,6vw,5.5rem)] uppercase leading-[0.82]"
          lineClassName="[font-variation-settings:'wdth'_70,'wght'_850]"
          lines={[p.name]}
        />
        <Reveal delay={0.1}>
          <p className="mt-4 font-serif text-2xl italic leading-snug text-paper sm:text-3xl">
            {p.tagline}
          </p>
        </Reveal>

        <Reveal delay={0.15} className="mt-8 space-y-6">
          {p.problem && (
            <div>
              <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-fog">
                The problem
              </p>
              <p className="mt-2 leading-relaxed text-paper/90">{p.problem}</p>
            </div>
          )}
          <div>
            <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-fog">
              {p.paper ? "The work" : "What I built"}
            </p>
            <p className="mt-2 leading-relaxed text-fog">{p.solution}</p>
          </div>
          {p.decisions && (
            <div>
              <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-fog">
                Key decisions
              </p>
              <ul className="mt-2 space-y-1.5">
                {p.decisions.map((d) => (
                  <li key={d} className="flex gap-3 leading-relaxed text-fog">
                    <span
                      aria-hidden="true"
                      className="mt-[0.75em] h-px w-4 shrink-0 bg-signal"
                    />
                    {d}
                  </li>
                ))}
              </ul>
            </div>
          )}
          <div className="flex flex-wrap gap-2">
            {p.stack.map((s) => (
              <Chip key={s} night>
                {s}
              </Chip>
            ))}
          </div>
        </Reveal>

        <Reveal
          delay={0.2}
          className="mt-8 flex flex-wrap items-center gap-3 lg:mt-auto lg:pt-8"
        >
          {p.github && (
            <Magnetic>
              <a
                href={p.github}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex min-h-11 items-center gap-2 rounded-full bg-paper px-5 text-sm font-medium text-ink"
              >
                <GithubMark className="h-4 w-4" />
                Source
                <span className="sr-only">
                  for {p.name} on GitHub (opens in new tab)
                </span>
              </a>
            </Magnetic>
          )}
          {p.live && (
            <Magnetic>
              <a
                href={p.live}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex min-h-11 items-center gap-2 rounded-full border border-white/30 px-5 text-sm font-medium transition-colors hover:border-signal hover:text-signal"
              >
                Live site
                <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
                <span className="sr-only">for {p.name} (opens in new tab)</span>
              </a>
            </Magnetic>
          )}
          {p.paper && (
            <Magnetic>
              <a
                href={p.paper}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex min-h-11 items-center gap-2 rounded-full bg-paper px-5 text-sm font-medium text-ink"
              >
                Read the paper
                <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
                <span className="sr-only">(PDF, opens in new tab)</span>
              </a>
            </Magnetic>
          )}
          {p.status && (
            <span className="inline-flex min-h-11 items-center rounded-full border border-dashed border-white/25 px-5 font-mono text-[11px] uppercase tracking-[0.14em] text-fog">
              {p.status}
            </span>
          )}
        </Reveal>
      </div>
    </article>
  );
}

export function Work() {
  return (
    <section
      id="work"
      aria-labelledby="work-title"
      className="on-night relative bg-night py-20 text-paper sm:py-24"
    >
      <Shell>
        <Folio index="03" label="Selected work" note="Night routes" night />
        <div className="mt-10 flex flex-wrap items-end justify-between gap-8">
          <MaskedLines
            id="work-title"
            className="font-serif text-[clamp(2.5rem,4.6vw,4.25rem)] leading-[0.95] tracking-[-0.015em]"
            lines={[
              "Products, not",
              <span key="b" className="italic">
                portfolio <span className="text-signal">pieces.</span>
              </span>,
            ]}
          />
          <Reveal delay={0.2}>
            <p className="max-w-xs font-mono text-[11px] uppercase leading-relaxed tracking-[0.16em] text-fog">
              Each preview is a live, interactive sketch. Play the keys. Fire
              the request.
            </p>
          </Reveal>
        </div>

        <div className="mt-10 divide-y divide-white/10">
          {projects.map((p, i) => (
            <ProjectSpread key={p.slug} p={p} i={i} />
          ))}
        </div>
      </Shell>
    </section>
  );
}
