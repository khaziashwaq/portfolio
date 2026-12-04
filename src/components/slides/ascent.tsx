"use client";

import { motion } from "framer-motion";
import { ArrowUp } from "lucide-react";
import { Slide, SlideHeader } from "@/components/carousel";
import { cn } from "@/lib/utils";

const ease = [0.25, 0.1, 0.25, 1] as const;

interface Checkpoint {
  altitude: string;
  metres: number;
  company: string;
  companyNote?: string;
  role: string;
  period: string;
  achievements: string[];
  tech: string[];
  lesson: string;
  current?: boolean;
}

const checkpoints: Checkpoint[] = [
  {
    altitude: "Base",
    metres: 0,
    company: "BitGlaze",
    role: "Frontend Developer Intern",
    period: "Jan 2023 – Apr 2023",
    achievements: [
      "Built a Next.js dashboard with interactive BI visualizations, helping teams make faster and more informed decisions.",
      "Improved frontend performance, responsiveness, and accessibility while collaborating closely with cross-functional teams.",
    ],
    tech: ["Next.js", "React", "Golang", "Chart.js"],
    lesson: "Data visualization and cross-functional product delivery.",
  },
  {
    altitude: "1000m",
    metres: 1000,
    company: "HSBC",
    role: "Software Engineer",
    period: "Aug 2023 – May 2025",
    achievements: [
      "Built and deployed APIs for Asia Pacific operations, improving reliability, reducing errors, and supporting large-scale integrations.",
      "Developed APIs using Spring Boot, Docker, Kubernetes, and Jenkins, earning the Circle of Excellence award for high-performance delivery.",
    ],
    tech: ["Spring Boot", "Docker", "Kubernetes", "Jenkins"],
    lesson: "API governance at banking-grade scale.",
  },
  {
    altitude: "2200m",
    metres: 2200,
    company: "Inspera",
    companyNote: "SA Technologies Inc.",
    role: "Software Engineer",
    period: "Jun 2025 – Present",
    achievements: [
      "Built core features for the exam lockdown and remote proctoring platform, improving security and reliability.",
      "Developed authoring tools with React and Next.js while leading accessibility initiatives aligned with WCAG 2.2 AA.",
    ],
    tech: ["React", "Next.js", "TypeScript", "Go", "Redux"],
    lesson: "Building accessible products at enterprise scale.",
    current: true,
  },
];

const SUMMIT = 3000;

/** Vertical altitude gauge — decorative summary of the timeline. */
function AltitudeGauge() {
  return (
    <div className="relative mt-12 hidden h-72 lg:block" aria-hidden="true">
      {/* Unclimbed (dashed) + climbed (solid) route */}
      <div className="absolute left-[5px] top-0 h-full w-px border-l border-dashed border-border-strong" />
      <motion.div
        className="absolute bottom-0 left-[5px] w-px origin-bottom bg-accent-strong"
        style={{ height: `${(2200 / SUMMIT) * 100}%` }}
        initial={{ scaleY: 0 }}
        animate={{ scaleY: 1 }}
        transition={{ duration: 0.9, delay: 0.3, ease }}
      />

      <div className="absolute -top-1 left-6 flex items-center gap-2 font-mono text-label uppercase tracking-[0.18em] text-subtle">
        <ArrowUp className="h-3.5 w-3.5" />
        Next summit
      </div>

      {checkpoints.map((cp) => (
        <div
          key={cp.company}
          className="absolute left-0 flex translate-y-1/2 items-center gap-4"
          style={{ bottom: `${(cp.metres / SUMMIT) * 100}%` }}
        >
          <span
            className={cn(
              "h-[11px] w-[11px] rounded-full border-2",
              cp.current
                ? "border-accent-strong bg-accent-strong shadow-[0_0_0_4px_rgba(59,130,246,0.18)]"
                : "border-accent-strong bg-background"
            )}
          />
          <span className="font-mono text-label tabular-nums text-subtle">
            {cp.altitude}
          </span>
          <span
            className={cn(
              "text-sm font-medium",
              cp.current ? "text-foreground" : "text-muted-foreground"
            )}
          >
            {cp.company}
          </span>
        </div>
      ))}
    </div>
  );
}

export function AscentSlide() {
  const ordered = [...checkpoints].reverse();

  return (
    <Slide id="ascent">
      <div className="mx-auto flex min-h-full w-full max-w-6xl items-center px-6 pt-12 sm:px-12 sm:pt-16 lg:px-16">
        <div className="grid w-full gap-10 lg:grid-cols-12 lg:gap-12">
          <div className="lg:col-span-4">
            <SlideHeader
              index="02"
              eyebrow="Ascent"
              title="Progression"
              lede="Every role is altitude gained."
            />
            <AltitudeGauge />
          </div>

          <ol className="lg:col-span-8">
            {ordered.map((cp, index) => (
              <motion.li
                key={cp.company}
                className="grid gap-x-6 gap-y-2 border-t border-border py-6 first:border-t-border-strong sm:grid-cols-[8.5rem_1fr]"
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.4, delay: 0.15 + index * 0.08, ease }}
              >
                <div className="flex items-baseline gap-3 sm:block">
                  <p
                    className={cn(
                      "font-display text-2xl font-semibold tabular-nums tracking-tight",
                      cp.current ? "text-accent-color" : "text-muted-foreground"
                    )}
                  >
                    {cp.altitude}
                  </p>
                  <p className="font-mono text-label tabular-nums text-subtle sm:mt-1">
                    {cp.period}
                  </p>
                </div>

                <div>
                  <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
                    <h3 className="text-xl font-semibold tracking-tight">
                      {cp.company}
                      {cp.companyNote && (
                        <span className="ml-2 text-sm font-normal text-subtle">
                          ({cp.companyNote})
                        </span>
                      )}
                    </h3>
                    {cp.current && (
                      <span className="rounded-full border border-accent-strong/40 bg-accent-strong/10 px-2 py-0.5 font-mono text-label uppercase tracking-wider text-accent-color">
                        Current
                      </span>
                    )}
                  </div>
                  <p className="mt-0.5 text-sm text-muted-foreground">
                    {cp.role}
                  </p>

                  <ul className="mt-3 space-y-2">
                    {cp.achievements.map((a) => (
                      <li
                        key={a}
                        className="flex gap-3 text-[0.95rem] leading-relaxed text-foreground/85"
                      >
                        <span
                          className="mt-[0.7em] h-px w-3 shrink-0 bg-subtle"
                          aria-hidden="true"
                        />
                        {a}
                      </li>
                    ))}
                  </ul>

                  <div className="mt-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                    <p className="text-sm text-muted-foreground">
                      <span className="mr-2 font-mono text-label uppercase tracking-wider text-subtle">
                        Lesson
                      </span>
                      {cp.lesson}
                    </p>
                    <ul className="flex flex-wrap gap-1.5" aria-label="Tech stack">
                      {cp.tech.map((t) => (
                        <li
                          key={t}
                          className="rounded border border-border bg-surface px-2 py-0.5 font-mono text-label text-muted-foreground"
                        >
                          {t}
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>
              </motion.li>
            ))}
          </ol>
        </div>
      </div>
    </Slide>
  );
}
