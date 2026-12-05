"use client";

import { interests } from "@/content/site";
import { Rack } from "./rack";
import { Folio, MaskedLines, Reveal, Shell } from "./primitives";

function Marquee() {
  const row = [...interests, ...interests];
  return (
    <div
      className="group relative overflow-hidden border-y border-rule-strong py-4"
      aria-label={`Interests: ${interests.join(", ")}`}
    >
      <div
        className="flex w-max animate-marquee gap-10 group-hover:[animation-play-state:paused]"
        aria-hidden="true"
      >
        {[...row, ...row].map((t, i) => (
          <span
            key={i}
            className="flex items-center gap-10 whitespace-nowrap font-serif text-4xl italic sm:text-5xl"
          >
            {t}
            <span className="font-sans text-2xl not-italic text-signal">✳</span>
          </span>
        ))}
      </div>
    </div>
  );
}

export function Skills() {
  return (
    <section
      id="skills"
      aria-labelledby="skills-title"
      className="relative py-16 lg:py-12"
    >
      <Shell>
        <Folio index="01" label="Skills" note="The rack" />

        {/* Skills — the rack */}
        <div className="mt-8">
          <div className="flex flex-wrap items-end justify-between gap-6">
            <MaskedLines
              as="h2"
              id="skills-title"
              className="font-serif text-3xl leading-[0.95] sm:text-4xl"
              lines={[
                "Skills —",
                <span key="b" className="italic">
                  what I carry on{" "}
                  <span className="text-signal-deep">every climb.</span>
                </span>,
              ]}
            />
            <Reveal delay={0.15}>
              <p className="max-w-xs font-mono text-[11px] uppercase leading-relaxed tracking-[0.16em] text-ink-3">
                Skills from my CV, roped by layer — pick a workplace to see what
                I used there.
              </p>
            </Reveal>
          </div>
          <Reveal delay={0.1} className="mt-6">
            <Rack />
          </Reveal>
        </div>
      </Shell>

      {/* Interests */}
      <div className="mt-14">
        <Shell>
          <p className="mb-4 font-mono text-[11px] uppercase tracking-[0.2em] text-ink-3">
            Currently curious about
          </p>
        </Shell>
        <Marquee />
      </div>
    </section>
  );
}
