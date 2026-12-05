"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import { stack, type Place, type ToolGroup } from "@/content/site";
import { cn } from "@/lib/utils";
import { ease } from "./primitives";

const FILTERS: Place[] = ["Inspera", "HSBC", "BitGlaze"];

const ROPES: { id: ToolGroup; note: string; color: string }[] = [
  { id: "Interface", note: "What people touch", color: "var(--signal)" },
  { id: "Services", note: "What they never see", color: "var(--ink)" },
  { id: "Delivery", note: "How it ships", color: "#7f9aa1" },
];

/** A braided climbing rope: two twisted strands, drawn with stripes. */
const ropeStyle = (color: string) => ({
  backgroundImage: `repeating-linear-gradient(115deg, ${color} 0 3px, transparent 3px 6px), linear-gradient(${color}, ${color})`,
  backgroundSize: "auto, 100% 1px",
  backgroundPosition: "0 0, 0 50%",
  backgroundRepeat: "repeat, no-repeat",
});

type Skill = (typeof stack)[number];

function describe(t: Skill) {
  return t.at.length ? `used at ${t.at.join(" and ")}` : "";
}

/**
 * The stack as four climbing ropes, one per layer of a product. Each skill is
 * a knot threaded on its rope, with lettered belay tags for where it was used.
 * Compact enough to read at a glance; hover a knot for the full note.
 */
export function Rack() {
  const [place, setPlace] = useState<Place | null>(null);
  const [focus, setFocus] = useState<Skill | null>(null);

  return (
    <div>
      {/* Filter + legend */}
      <div className="flex flex-wrap items-center gap-x-6 gap-y-3">
        <div
          className="flex flex-wrap items-center gap-2"
          role="group"
          aria-label="Filter skills by workplace"
        >
          <span className="mr-1 font-mono text-[11px] uppercase tracking-[0.18em] text-ink-3">
            Used at
          </span>
          {FILTERS.map((p) => (
            <button
              key={p}
              type="button"
              aria-pressed={place === p}
              onClick={() => setPlace((cur) => (cur === p ? null : p))}
              className={cn(
                "inline-flex min-h-9 items-center gap-2 rounded-full border px-3.5 font-mono text-[11px] uppercase tracking-[0.14em] transition-colors",
                place === p
                  ? "border-ink bg-ink text-paper"
                  : "border-rule-strong text-ink-2 hover:border-ink",
              )}
            >
              {p}
            </button>
          ))}
        </div>
        <p
          className="ml-auto font-mono text-[11px] uppercase tracking-[0.16em] text-ink-3"
          aria-live="polite"
        >
          {place
            ? `${stack.filter((t) => t.at.includes(place)).length} of ${stack.length} used at ${place}`
            : `${stack.length} skills · ${ROPES.length} ropes`}
        </p>
      </div>

      {/* Ropes */}
      <div className="mt-6 divide-y divide-rule">
        {ROPES.map((rope, ri) => {
          const skills = stack.filter((t) => t.group === rope.id);
          return (
            <section
              key={rope.id}
              aria-labelledby={`rope-${rope.id}`}
              className="grid gap-3 py-4 md:grid-cols-[10.5rem_1fr] md:gap-6"
            >
              <header className="flex items-baseline gap-3 md:block">
                <h3
                  id={`rope-${rope.id}`}
                  className="font-display text-xl uppercase leading-none [font-variation-settings:'wdth'_72,'wght'_850]"
                >
                  {rope.id}
                </h3>
                <p className="font-serif text-[15px] italic text-ink-2 md:mt-1">
                  {rope.note}
                </p>
              </header>

              <ul className="flex flex-wrap items-center gap-y-2.5">
                {skills.map((t, i) => {
                  const dim = place !== null && !t.at.includes(place);
                  return (
                    <motion.li
                      key={t.name}
                      className="relative flex items-center"
                      initial={{ opacity: 0, x: -18 }}
                      whileInView={{ opacity: 1, x: 0 }}
                      viewport={{ once: true, margin: "0px 0px -40px 0px" }}
                      transition={{
                        duration: 0.55,
                        delay: ri * 0.08 + i * 0.035,
                        ease,
                      }}
                    >
                      {/* rope running into this knot */}
                      <span
                        aria-hidden="true"
                        className="h-[5px] w-4 sm:w-6"
                        style={ropeStyle(rope.color)}
                      />
                      <span
                        tabIndex={0}
                        onMouseEnter={() => setFocus(t)}
                        onMouseLeave={() => setFocus(null)}
                        onFocus={() => setFocus(t)}
                        onBlur={() => setFocus(null)}
                        aria-label={
                          t.at.length ? `${t.name}, ${describe(t)}` : t.name
                        }
                        className={cn(
                          "group inline-flex cursor-default items-center rounded-full border-2 bg-paper px-3 py-1 transition-all duration-300",
                          "hover:-translate-y-0.5 hover:shadow-[3px_3px_0_var(--ink)] focus-visible:-translate-y-0.5",
                          dim ? "border-ink/15 opacity-35" : "border-ink",
                        )}
                      >
                        <span className="text-[14px] font-semibold leading-none tracking-[-0.01em]">
                          {t.name}
                        </span>
                      </span>
                    </motion.li>
                  );
                })}
                {/* loose end of the rope */}
                <li aria-hidden="true" className="flex items-center">
                  <span className="h-[5px] w-6" style={ropeStyle(rope.color)} />
                  <span
                    className="h-2.5 w-2.5 rounded-full border-2"
                    style={{ borderColor: rope.color }}
                  />
                </li>
              </ul>
            </section>
          );
        })}
      </div>

      <p
        className="mt-3 min-h-5 font-mono text-[11px] uppercase tracking-[0.16em] text-ink-3"
        aria-hidden="true"
      >
        {focus ? (
          <>
            <span className="text-signal-deep">{focus.name}</span> —{" "}
            {focus.group} · {describe(focus)}
          </>
        ) : (
          "Hover a knot to see where I used it"
        )}
      </p>
    </div>
  );
}
