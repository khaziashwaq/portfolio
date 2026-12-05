"use client";

import { useEffect, useRef, useState, type KeyboardEvent } from "react";
import { AnimatePresence, animate, motion, useInView } from "framer-motion";
import { Flag } from "lucide-react";
import { camps, education } from "@/content/site";
import { cn } from "@/lib/utils";
import { Chip, Folio, MaskedLines, Reveal, Shell, ease } from "./primitives";

/** Terrain profile in % coordinates; starred points are the camps. */
const PROFILE: [number, number][] = [
  [0, 94],
  [5, 89],
  [12, 82],
  [17, 79],
  [21, 81],
  [27, 71],
  [32, 73],
  [38, 61],
  [45, 55],
  [50, 57],
  [55, 47],
  [60, 50],
  [66, 37],
  [71, 39],
  [78, 22],
];
const AHEAD: [number, number][] = [
  [78, 22],
  [83, 24],
  [89, 14],
  [96, 7],
];
const CAMP_POS: Record<string, [number, number]> = {
  bitglaze: [12, 82],
  hsbc: [45, 55],
  inspera: [78, 22],
};

const toPath = (pts: [number, number][]) =>
  pts.map(([x, y], i) => `${i ? "L" : "M"}${x} ${y}`).join(" ");

/** Animates the numeric part of "~30%", "15+", "25%"; anything else renders as-is. */
function CountUp({ value }: { value: string }) {
  const ref = useRef<HTMLSpanElement>(null);
  const inView = useInView(ref, { once: true });
  const match = value.match(/^(\D*)(\d+)(.*)$/);
  const [n, setN] = useState(match ? 0 : null);

  useEffect(() => {
    if (!match || !inView) return;
    const target = Number(match[2]);
    const reduce = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;
    const controls = animate(0, target, {
      duration: reduce ? 0 : 1.2,
      ease: [0.16, 1, 0.3, 1],
      onUpdate: (v) => setN(Math.round(v)),
    });
    return () => controls.stop();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [inView, value]);

  if (!match) return <span ref={ref}>{value}</span>;
  return (
    <span ref={ref} className="tabular-nums">
      {match[1]}
      {n}
      {match[3]}
    </span>
  );
}

export function Ascent() {
  const [selected, setSelected] = useState("inspera");
  const tabRefs = useRef<(HTMLButtonElement | null)[]>([]);
  const camp = camps.find((c) => c.id === selected)!;
  const [cx, cy] = CAMP_POS[selected];

  const onKey = (e: KeyboardEvent, i: number) => {
    const dir =
      e.key === "ArrowRight" || e.key === "ArrowUp"
        ? 1
        : e.key === "ArrowLeft" || e.key === "ArrowDown"
          ? -1
          : 0;
    if (!dir) return;
    e.preventDefault();
    const next = (i + dir + camps.length) % camps.length;
    setSelected(camps[next].id);
    tabRefs.current[next]?.focus();
  };

  return (
    <section
      id="ascent"
      aria-labelledby="ascent-title"
      className="relative py-24 lg:flex lg:h-dvh lg:min-h-[640px] lg:flex-col lg:py-8"
    >
      <Shell className="lg:flex lg:min-h-0 lg:flex-1 lg:flex-col">
        <Folio
          index="02"
          label="The Ascent"
          note="Elevation profile · 2023 → now"
        />

        <div className="mt-8 flex flex-wrap items-end justify-between gap-6 lg:mt-6">
          <MaskedLines
            id="ascent-title"
            className="font-serif text-[clamp(2.5rem,4.2vw,4rem)] leading-[0.95] tracking-[-0.015em]"
            lines={[
              <span key="a">
                Every role is{" "}
                <span className="italic">
                  altitude <span className="text-signal-deep">gained.</span>
                </span>
              </span>,
            ]}
          />
          <Reveal delay={0.2}>
            <p className="max-w-xs font-mono text-[11px] uppercase leading-relaxed tracking-[0.16em] text-ink-3">
              Select a camp — or use ← → keys — to read the log from that
              altitude.
            </p>
          </Reveal>
        </div>

        <div className="mt-10 grid gap-16 lg:mt-8 lg:min-h-0 lg:flex-1 lg:grid-cols-12 lg:gap-10">
          {/* Elevation profile — fills the left column's height on desktop */}
          <div className="lg:col-span-7 lg:min-h-0 lg:pb-12">
            <div className="relative aspect-[16/10] w-full sm:aspect-[16/8] lg:aspect-auto lg:h-full">
              {/* Drawn left→right with a clip reveal (pathLength dashing breaks with non-scaling strokes) */}
              <motion.div
                className="absolute inset-0"
                initial={{ clipPath: "inset(0 100% 0 0)" }}
                whileInView={{ clipPath: "inset(0 0% 0 0)" }}
                viewport={{ once: true, margin: "0px 0px -80px 0px" }}
                transition={{ duration: 2.2, ease: [0.65, 0, 0.35, 1] }}
              >
                <svg
                  viewBox="0 0 100 100"
                  preserveAspectRatio="none"
                  className="absolute inset-0 h-full w-full overflow-visible"
                  aria-hidden="true"
                >
                  <defs>
                    <pattern
                      id="hatch"
                      width="1.2"
                      height="1.2"
                      patternUnits="userSpaceOnUse"
                      patternTransform="rotate(45)"
                    >
                      <line
                        x1="0"
                        y1="0"
                        x2="0"
                        y2="1.2"
                        stroke="var(--ink)"
                        strokeOpacity="0.08"
                        strokeWidth="0.5"
                      />
                    </pattern>
                  </defs>
                  {/* altitude gridlines */}
                  {[
                    [82, "0000"],
                    [55, "1000"],
                    [22, "2200"],
                  ].map(([y]) => (
                    <line
                      key={y}
                      x1="0"
                      x2="100"
                      y1={y}
                      y2={y}
                      stroke="var(--rule-strong)"
                      strokeDasharray="0.5 1"
                      vectorEffect="non-scaling-stroke"
                    />
                  ))}
                  <motion.path
                    d={`${toPath(PROFILE)} L78 100 L0 100 Z`}
                    fill="url(#hatch)"
                    initial={{ opacity: 0 }}
                    whileInView={{ opacity: 1 }}
                    viewport={{ once: true }}
                    transition={{ duration: 1.2, delay: 0.6 }}
                  />
                  <motion.path
                    d={toPath(PROFILE)}
                    fill="none"
                    stroke="var(--ink)"
                    strokeWidth="1.5"
                    vectorEffect="non-scaling-stroke"
                    strokeLinejoin="round"
                  />
                  <motion.path
                    d={toPath(AHEAD)}
                    fill="none"
                    stroke="var(--signal)"
                    strokeWidth="1.5"
                    strokeDasharray="4 5"
                    vectorEffect="non-scaling-stroke"
                    initial={{ opacity: 0 }}
                    whileInView={{ opacity: 1 }}
                    viewport={{ once: true }}
                    transition={{ duration: 0.8, delay: 1.9 }}
                  />
                </svg>
              </motion.div>

              {/* gridline labels */}
              {[
                [82, "0000 m"],
                [55, "1000 m"],
                [22, "2200 m"],
              ].map(([y, l]) => (
                <span
                  key={l}
                  className="absolute right-0 -translate-y-full pb-1 font-mono text-[10px] tracking-[0.12em] text-ink-3"
                  style={{ top: `${y}%` }}
                  aria-hidden="true"
                >
                  {l}
                </span>
              ))}
              <span
                className="absolute right-[2%] top-0 font-mono text-[10px] uppercase tracking-[0.16em] text-signal-deep"
                aria-hidden="true"
              >
                Next summit →
              </span>

              {/* climber */}
              <motion.span
                aria-hidden="true"
                className="pointer-events-none absolute z-10 -translate-x-1/2 -translate-y-full pb-3 text-signal"
                animate={{ left: `${cx}%`, top: `${cy}%` }}
                transition={{ type: "spring", stiffness: 120, damping: 18 }}
              >
                <Flag className="h-5 w-5 fill-signal" />
              </motion.span>

              {/* camps = tabs */}
              <div
                role="tablist"
                aria-label="Career camps"
                className="absolute inset-0"
              >
                {camps.map((c, i) => {
                  const [x, y] = CAMP_POS[c.id];
                  const isSel = c.id === selected;
                  return (
                    <button
                      key={c.id}
                      ref={(el) => {
                        tabRefs.current[i] = el;
                      }}
                      role="tab"
                      id={`camp-${c.id}`}
                      aria-selected={isSel}
                      aria-controls="camp-panel"
                      tabIndex={isSel ? 0 : -1}
                      onClick={() => setSelected(c.id)}
                      onKeyDown={(e) => onKey(e, i)}
                      className="group absolute flex -translate-x-1/2 flex-col items-center"
                      style={{
                        left: `${x}%`,
                        top: `${y}%`,
                        transform: "translate(-50%, -50%)",
                      }}
                    >
                      <span
                        className={cn(
                          "block h-5 w-5 rounded-full border-2 transition-all duration-300",
                          isSel
                            ? "scale-110 border-signal bg-signal shadow-[0_0_0_8px_rgba(255,79,23,0.15)]"
                            : "border-ink bg-paper group-hover:bg-ink",
                        )}
                      />
                      <span className="absolute top-full mt-3 whitespace-nowrap text-center">
                        <span
                          className={cn(
                            "block font-display text-base uppercase leading-none sm:text-2xl",
                            isSel ? "text-ink" : "text-ink-2",
                          )}
                          style={{
                            fontVariationSettings: '"wdth" 75, "wght" 800',
                          }}
                        >
                          {c.company}
                        </span>
                        <span className="mt-1 block font-mono text-[10px] tracking-[0.12em] text-ink-3">
                          {c.altitude ? `${c.altitude} m` : "Base"}
                        </span>
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>
            <p className="mt-6 flex flex-wrap items-baseline gap-x-3 gap-y-1 border-t border-rule-strong pt-3 font-mono text-[11px] uppercase tracking-[0.14em] text-ink-3">
              <span className="text-signal-deep">Trailhead</span>
              <span className="text-ink">{education.degree}</span>
              <span>· {education.school}</span>
              <span>· {education.period}</span>
              <span>· {education.grade}</span>
            </p>
          </div>

          {/* Log entry — right column on desktop */}
          <div
            id="camp-panel"
            role="tabpanel"
            aria-labelledby={`camp-${camp.id}`}
            className="border-t border-rule-strong pt-10 lg:col-span-5 lg:border-l lg:border-t-0 lg:pl-10 lg:pt-0"
          >
            <AnimatePresence mode="wait">
              <motion.div
                key={camp.id}
                initial={{ opacity: 0, x: 28 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -16 }}
                transition={{ duration: 0.45, ease }}
                className="flex flex-col gap-6"
              >
                <div>
                  <p className="font-mono text-[11px] uppercase tracking-[0.18em] text-ink-3">
                    {camp.period}
                    {camp.current && (
                      <span className="ml-3 text-signal-deep">
                        ● You are here
                      </span>
                    )}
                  </p>
                  <h3
                    className="mt-3 font-display text-5xl uppercase leading-[0.85]"
                    style={{ fontVariationSettings: '"wdth" 70, "wght" 850' }}
                  >
                    {camp.company}
                  </h3>
                  <p className="mt-2 text-sm text-ink-2">
                    {camp.role}
                    {camp.via && (
                      <span className="text-ink-3"> · via {camp.via}</span>
                    )}
                    <span className="text-ink-3"> · {camp.location}</span>
                  </p>
                  <p className="mt-4 font-serif text-xl italic leading-snug sm:text-[1.4rem]">
                    {camp.summary}
                  </p>
                  <div className="mt-4 flex flex-wrap gap-1.5">
                    {camp.tech.map((t) => (
                      <Chip key={t}>{t}</Chip>
                    ))}
                  </div>
                </div>

                <div>
                  <dl className="border-y border-rule-strong">
                    {camp.metrics.map((m) => (
                      <div
                        key={m.label}
                        className="border-b border-rule-strong py-3 last:border-b-0"
                      >
                        <dt className="sr-only">{m.label}</dt>
                        <dd className="grid grid-cols-[5.75rem_1fr] items-center gap-4">
                          <span
                            className="block font-display text-[2.4rem] leading-none text-signal-deep"
                            style={{
                              fontVariationSettings: '"wdth" 70, "wght" 800',
                            }}
                          >
                            <CountUp value={m.value} />
                          </span>
                          <span
                            className="block text-sm leading-snug text-ink-2"
                            aria-hidden="true"
                          >
                            {m.label}
                          </span>
                        </dd>
                      </div>
                    ))}
                  </dl>
                  <p className="mt-5 border-l-2 border-signal pl-4 font-mono text-[11px] uppercase leading-relaxed tracking-[0.14em] text-ink-2">
                    Lesson from this camp —{" "}
                    <span className="text-ink">{camp.lesson}</span>
                  </p>
                </div>
              </motion.div>
            </AnimatePresence>
          </div>
        </div>
      </Shell>
    </section>
  );
}
