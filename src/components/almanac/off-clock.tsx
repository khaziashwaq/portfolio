"use client";

import {
  useEffect,
  useRef,
  useState,
  type KeyboardEvent,
  type ReactNode,
} from "react";
import Image from "next/image";
import {
  AnimatePresence,
  motion,
  useMotionValueEvent,
  useReducedMotion,
  useScroll,
  useSpring,
  useTransform,
  type MotionValue,
} from "framer-motion";
import {
  ArrowUpRight,
  BookOpen,
  Dumbbell,
  GraduationCap,
  HandFist,
  MountainSnow,
  PenLine,
  Piano,
  type LucideIcon,
} from "lucide-react";
import { hobbies, learning, person, writing } from "@/content/site";
import type { Library } from "@/lib/goodreads";
import { cn } from "@/lib/utils";
import { Chip, Folio, Shell, ease } from "./primitives";

/* ------------------------------------------------------------------------ */
/* The eight hours of the off-duty clock                                     */
/* ------------------------------------------------------------------------ */

type Hour = { id: string; label: string; icon: LucideIcon };

const HOURS: Hour[] = [
  { id: "reading", label: "Reading", icon: BookOpen },
  { id: "learning", label: "Learning", icon: GraduationCap },
  { id: "writing", label: "Writing", icon: PenLine },
  { id: "mma", label: "MMA", icon: HandFist },
  { id: "bouldering", label: "Bouldering", icon: MountainSnow },
  { id: "keyboard", label: "Keyboard", icon: Piano },
  { id: "gym", label: "Gym", icon: Dumbbell },
];
const N = HOURS.length;
const STEP = 360 / N;

/* ------------------------------------------------------------------------ */
/* The dial                                                                  */
/* ------------------------------------------------------------------------ */

/** Live seconds in Pune; cumulative so the hand never spins backwards at :00. */
function useSecondHand() {
  const [tick, setTick] = useState<number | null>(null);
  useEffect(() => {
    const fmt = new Intl.DateTimeFormat("en-GB", {
      second: "2-digit",
      timeZone: person.timeZone,
    });
    let total = Number(fmt.format(new Date()));
    const first = setTimeout(() => setTick(total), 0);
    const t = setInterval(() => {
      total += 1;
      setTick(total);
    }, 1000);
    return () => {
      clearTimeout(first);
      clearInterval(t);
    };
  }, []);
  return tick;
}

function Dial({
  active,
  rotation,
  onSelect,
}: {
  active: number;
  rotation: MotionValue<number>;
  onSelect: (i: number) => void;
}) {
  const seconds = useSecondHand();
  const reduce = useReducedMotion();
  const tabs = useRef<(HTMLButtonElement | null)[]>([]);
  const arc = useTransform(rotation, [0, 360], [0, 1]);

  const onKey = (e: KeyboardEvent, i: number) => {
    const d =
      e.key === "ArrowRight" || e.key === "ArrowDown"
        ? 1
        : e.key === "ArrowLeft" || e.key === "ArrowUp"
          ? -1
          : 0;
    if (!d) return;
    e.preventDefault();
    const next = (i + d + N) % N;
    onSelect(next);
    tabs.current[next]?.focus();
  };

  const ActiveIcon = HOURS[active].icon;

  return (
    <div className="relative aspect-square w-[min(64vw,31dvh)] sm:w-[min(46vh,470px)]">
      <svg
        viewBox="0 0 400 400"
        className="absolute inset-0 h-full w-full"
        aria-hidden="true"
      >
        <circle
          cx="200"
          cy="200"
          r="194"
          fill="var(--paper-2)"
          stroke="var(--ink)"
          strokeWidth="3"
        />
        <circle
          cx="200"
          cy="200"
          r="150"
          fill="none"
          stroke="var(--rule-strong)"
          strokeDasharray="2 5"
        />
        {Array.from({ length: 60 }, (_, i) => (
          <line
            key={i}
            x1="200"
            y1="12"
            x2="200"
            y2={i % 5 === 0 ? 30 : 20}
            stroke="var(--ink)"
            strokeOpacity={i % 5 === 0 ? 0.9 : 0.35}
            strokeWidth={i % 5 === 0 ? 2.5 : 1}
            transform={`rotate(${i * 6} 200 200)`}
          />
        ))}
        {/* progress arc — how far through the evening you've scrolled */}
        <motion.circle
          cx="200"
          cy="200"
          r="172"
          fill="none"
          stroke="var(--signal)"
          strokeWidth="5"
          strokeLinecap="round"
          transform="rotate(-90 200 200)"
          style={{ pathLength: arc }}
        />
      </svg>

      {/* hour hand: a full-size layer rotating about the dial's centre */}
      <motion.div
        aria-hidden="true"
        className="absolute inset-0"
        style={{ rotate: rotation }}
      >
        <span className="absolute bottom-1/2 left-1/2 h-[31%] w-2.5 -translate-x-1/2 rounded-full bg-signal ring-2 ring-ink" />
      </motion.div>
      {/* second hand: real Pune time */}
      {seconds !== null && (
        <div
          aria-hidden="true"
          className={cn(
            "absolute inset-0",
            !reduce && "transition-transform duration-300 ease-out",
          )}
          style={{ transform: `rotate(${seconds * 6}deg)` }}
        >
          <span className="absolute bottom-1/2 left-1/2 h-[45%] w-[2px] -translate-x-1/2 bg-ink" />
        </div>
      )}

      {/* centre plate */}
      <div className="absolute left-1/2 top-1/2 flex h-[38%] w-[38%] -translate-x-1/2 -translate-y-1/2 flex-col items-center justify-center rounded-full border-2 border-ink bg-paper text-center">
        <AnimatePresence mode="wait">
          <motion.div
            key={active}
            initial={{ opacity: 0, scale: 0.8 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.9 }}
            transition={{ duration: 0.25 }}
            className="flex flex-col items-center"
          >
            <ActiveIcon
              className="h-5 w-5 text-signal-deep sm:h-6 sm:w-6"
              aria-hidden="true"
            />
            <span className="mt-1 font-display text-base uppercase leading-none [font-variation-settings:'wdth'_72,'wght'_850] sm:text-xl">
              {HOURS[active].label}
            </span>
            <span className="mt-1 font-mono text-[9px] uppercase tracking-[0.16em] text-ink-3">
              Hour {String(active + 1).padStart(2, "0")} /{" "}
              {String(N).padStart(2, "0")}
            </span>
          </motion.div>
        </AnimatePresence>
      </div>

      {/* hour markers = tabs */}
      <div
        role="tablist"
        aria-label="Off the clock"
        className="absolute inset-0"
      >
        {HOURS.map((h, i) => {
          const a = (i * STEP * Math.PI) / 180;
          const Icon = h.icon;
          const isActive = i === active;
          return (
            <button
              key={h.id}
              ref={(el) => {
                tabs.current[i] = el;
              }}
              type="button"
              role="tab"
              id={`hour-tab-${h.id}`}
              aria-selected={isActive}
              aria-controls="hour-panel"
              aria-label={h.label}
              tabIndex={isActive ? 0 : -1}
              onClick={() => onSelect(i)}
              onKeyDown={(e) => onKey(e, i)}
              className={cn(
                "absolute flex h-10 w-10 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full border-2 border-ink transition-all duration-300 sm:h-12 sm:w-12",
                isActive
                  ? "scale-110 bg-ink text-paper shadow-[3px_3px_0_var(--signal)]"
                  : "bg-paper text-ink hover:bg-paper-2",
              )}
              style={{
                left: `${50 + Math.sin(a) * 37}%`,
                top: `${50 - Math.cos(a) * 37}%`,
              }}
            >
              <Icon className="h-4 w-4 sm:h-5 sm:w-5" aria-hidden="true" />
            </button>
          );
        })}
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------------ */
/* What each hour holds                                                      */
/* ------------------------------------------------------------------------ */

function Kicker({ children }: { children: ReactNode }) {
  return (
    <p className="font-mono text-[11px] uppercase tracking-[0.2em] text-signal-deep">
      {children}
    </p>
  );
}

function ReadingPanel({ library }: { library: Library | null }) {
  const [hover, setHover] = useState(0);
  if (!library) {
    return (
      <p className="text-lg text-ink-2">
        The shelf couldn&apos;t be reached just now —{" "}
        <a
          href={person.links.goodreads}
          target="_blank"
          rel="noopener noreferrer"
          className="underline underline-offset-4"
        >
          browse it on Goodreads
        </a>
        .
      </p>
    );
  }
  const books = library.favorites.slice(0, 6);
  return (
    <div>
      <Kicker>Hour 01 · Reading</Kicker>
      <h3 className="mt-2 font-serif text-3xl italic leading-tight sm:mt-3 sm:text-5xl">
        Books that shaped the climb.
      </h3>
      <p className="mt-3 font-mono text-[11px] uppercase tracking-[0.16em] text-ink-2">
        <span className="text-ink">{library.counts.read}</span> read ·{" "}
        <span className="text-ink">{library.counts.currentlyReading}</span>{" "}
        reading · <span className="text-ink">{library.counts.toRead}</span> up
        next
      </p>
      {/* a fanned hand of covers */}
      <ul className="mt-4 flex h-[130px] items-end pl-5 sm:mt-6 sm:h-[200px] sm:pl-2">
        {books.map((b, i) => {
          const spread = (i - (books.length - 1) / 2) * 6;
          return (
            <li
              key={b.link}
              className="-ml-8 first:ml-0 sm:-ml-5"
              style={{ zIndex: hover === i ? 20 : i }}
            >
              <a
                href={b.link}
                target="_blank"
                rel="noopener noreferrer"
                onMouseEnter={() => setHover(i)}
                onFocus={() => setHover(i)}
                aria-label={`${b.title} by ${b.author} (opens on Goodreads in new tab)`}
                className="block origin-bottom transition-transform duration-300 ease-out"
                style={{
                  transform: `rotate(${spread}deg) translateY(${hover === i ? -18 : 0}px)`,
                }}
              >
                <span className="relative block h-[114px] w-[76px] overflow-hidden rounded-[3px] shadow-[4px_4px_0_var(--ink)] ring-2 ring-ink sm:h-[180px] sm:w-[120px]">
                  <Image
                    src={b.cover}
                    alt=""
                    fill
                    sizes="120px"
                    className="object-cover"
                  />
                </span>
              </a>
            </li>
          );
        })}
      </ul>
      <p className="mt-4 min-h-[1.75rem]">
        <span className="font-serif text-xl italic">{books[hover]?.title}</span>
        <span className="ml-2 font-mono text-[11px] uppercase tracking-[0.14em] text-ink-3">
          {books[hover]?.author}
        </span>
      </p>
      <a
        href={person.links.goodreads}
        target="_blank"
        rel="noopener noreferrer"
        className="mt-1 inline-flex items-center gap-1 font-mono text-[11px] uppercase tracking-[0.16em] text-ink-2 hover:text-ink"
      >
        The full shelf on Goodreads
        <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
        <span className="sr-only">(opens in new tab)</span>
      </a>
    </div>
  );
}

function LearningPanel() {
  return (
    <div>
      <Kicker>Hour 02 · Learning</Kicker>
      <h3 className="mt-3 font-serif text-4xl leading-tight sm:text-5xl">
        {learning.title}
      </h3>
      <p className="mt-1 font-mono text-[11px] uppercase tracking-[0.16em] text-ink-3">
        via {learning.source}
      </p>
      <p className="mt-5 max-w-md text-lg leading-relaxed text-ink-2">
        {learning.text}
      </p>
      <div className="mt-5 flex flex-wrap gap-2">
        {learning.tags.map((t) => (
          <Chip key={t}>{t}</Chip>
        ))}
      </div>
    </div>
  );
}

function WritingPanel() {
  const outlets = [
    { label: writing.title, sub: "Essay · Medium", href: writing.href },
    {
      label: "The Substack",
      sub: "Newsletter · ashwaqkhazi.substack.com",
      href: person.links.substack,
    },
  ];
  return (
    <div>
      <Kicker>Hour 03 · Writing</Kicker>
      <h3 className="mt-3 font-serif text-4xl italic leading-tight sm:text-5xl">
        Thinking out loud.
      </h3>
      <ul className="mt-6 divide-y divide-rule-strong border-y border-rule-strong">
        {outlets.map((o) => (
          <li key={o.href}>
            <a
              href={o.href}
              target="_blank"
              rel="noopener noreferrer"
              className="group flex items-center justify-between gap-4 py-4"
            >
              <span>
                <span className="block font-serif text-2xl italic leading-tight transition-colors group-hover:text-signal-deep sm:text-3xl">
                  {o.label}
                </span>
                <span className="font-mono text-[10px] uppercase tracking-[0.16em] text-ink-3">
                  {o.sub}
                </span>
              </span>
              <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full border-2 border-ink transition-all group-hover:rotate-45 group-hover:bg-ink group-hover:text-paper">
                <ArrowUpRight className="h-5 w-5" aria-hidden="true" />
              </span>
              <span className="sr-only">(opens in new tab)</span>
            </a>
          </li>
        ))}
      </ul>
    </div>
  );
}

const HOBBY_STYLE: Record<string, { bg: string; fg: string }> = {
  MMA: { bg: "var(--ink)", fg: "var(--paper)" },
  Bouldering: { bg: "var(--signal)", fg: "var(--ink)" },
  Keyboard: { bg: "var(--paper-2)", fg: "var(--ink)" },
  Gym: { bg: "#7f9aa1", fg: "var(--ink)" },
};

function HobbyPanel({ index, hour }: { index: number; hour: Hour }) {
  const hobby = hobbies.find((h) => h.name === hour.label);
  if (!hobby) return null;
  const st = HOBBY_STYLE[hobby.name];
  const Icon = hour.icon;
  return (
    <div>
      <Kicker>
        Hour {String(index + 1).padStart(2, "0")} · Away from the keyboard
      </Kicker>
      <div className="mt-5 flex items-center gap-5 sm:gap-6">
        <motion.span
          initial={{ rotate: -24, scale: 0.6 }}
          animate={{ rotate: -6, scale: 1 }}
          transition={{ type: "spring", stiffness: 220, damping: 12 }}
          className="relative flex h-20 w-20 shrink-0 items-center justify-center rounded-full border-2 border-ink shadow-[4px_4px_0_var(--ink)] sm:h-28 sm:w-28"
          style={{ background: st.bg, color: st.fg }}
          aria-hidden="true"
        >
          <span
            className="absolute inset-[7px] rounded-full border border-dashed opacity-60"
            style={{ borderColor: st.fg }}
          />
          <Icon className="h-9 w-9 sm:h-11 sm:w-11" strokeWidth={1.8} />
        </motion.span>
        <h3
          className="font-display text-[clamp(2.75rem,7vw,5.5rem)] uppercase leading-[0.85]"
          style={{ fontVariationSettings: '"wdth" 68, "wght" 860' }}
        >
          {hobby.name}
        </h3>
      </div>
      <p className="mt-6 max-w-md font-serif text-2xl italic leading-snug text-ink-2 sm:text-[1.7rem]">
        {hobby.text}
      </p>
    </div>
  );
}

function Panel({ index, library }: { index: number; library: Library | null }) {
  const hour = HOURS[index];
  switch (hour.id) {
    case "reading":
      return <ReadingPanel library={library} />;
    case "learning":
      return <LearningPanel />;
    case "writing":
      return <WritingPanel />;
    default:
      return <HobbyPanel index={index} hour={hour} />;
  }
}

/* ------------------------------------------------------------------------ */
/* Section: a tall scroll track with one pinned screen                      */
/* ------------------------------------------------------------------------ */

/**
 * Off the clock, as an actual clock. The section pins while you scroll; the
 * hour hand sweeps round the dial and the panel becomes whatever it points
 * at. Every hour is also a button (and arrow-keyable), so scrolling is never
 * the only way through.
 */
export function OffClock({ library }: { library: Library | null }) {
  const trackRef = useRef<HTMLElement>(null);
  const [active, setActive] = useState(0);
  const { scrollYProgress } = useScroll({
    target: trackRef,
    offset: ["start start", "end end"],
  });

  useMotionValueEvent(scrollYProgress, "change", (v) => {
    setActive(Math.min(N - 1, Math.max(0, Math.floor(v * N))));
  });

  // the hand points at the middle of the current hour, sweeping smoothly between them
  const raw = useTransform(scrollYProgress, (v) =>
    Math.min((N - 1) * STEP, Math.max(0, (v * N - 0.5) * STEP)),
  );
  const rotation = useSpring(raw, { stiffness: 120, damping: 22 });

  const select = (i: number) => {
    const el = trackRef.current;
    if (!el) return;
    const reduce = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;
    const top = el.getBoundingClientRect().top + window.scrollY;
    const travel = el.offsetHeight - window.innerHeight;
    window.scrollTo({
      top: top + ((i + 0.5) / N) * travel,
      behavior: reduce ? "auto" : "smooth",
    });
    setActive(i);
  };

  return (
    <section
      id="off-clock"
      ref={trackRef}
      aria-labelledby="off-title"
      className="relative"
      style={{ height: `${N * 55 + 100}vh` }}
    >
      <div className="sticky top-0 flex h-dvh flex-col overflow-hidden pb-20 pt-6 sm:py-10">
        <Shell className="flex min-h-0 flex-1 flex-col">
          <Folio
            index="04"
            label="Off the clock"
            note="Scroll to wind the clock"
          />
          <h2
            id="off-title"
            className="mt-4 font-serif text-[clamp(1.9rem,3.4vw,3.25rem)] leading-[0.95] tracking-[-0.015em]"
          >
            What happens{" "}
            <span className="italic">
              between <span className="text-signal-deep">commits.</span>
            </span>
          </h2>

          <div className="mt-5 grid min-h-0 flex-1 content-center items-center gap-5 lg:mt-2 lg:grid-cols-[auto_1fr] lg:gap-16">
            <div className="flex justify-center lg:justify-start">
              <Dial active={active} rotation={rotation} onSelect={select} />
            </div>

            <div
              id="hour-panel"
              role="tabpanel"
              aria-labelledby={`hour-tab-${HOURS[active].id}`}
              className="min-h-[16rem] lg:min-h-[22rem]"
            >
              <AnimatePresence mode="wait">
                <motion.div
                  key={active}
                  initial={{ opacity: 0, y: 24 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -16 }}
                  transition={{ duration: 0.4, ease }}
                >
                  <Panel index={active} library={library} />
                </motion.div>
              </AnimatePresence>
            </div>
          </div>

          {/* hour ruler */}
          <ol
            className="mt-4 hidden grid-cols-7 gap-1 sm:grid"
            aria-hidden="true"
          >
            {HOURS.map((h, i) => (
              <li key={h.id} className="flex flex-col gap-1.5">
                <span
                  className={cn(
                    "h-1 rounded-full transition-colors duration-300",
                    i <= active ? "bg-signal" : "bg-rule-strong",
                  )}
                />
                <span
                  className={cn(
                    "font-mono text-[10px] uppercase tracking-[0.14em] transition-colors",
                    i === active ? "text-ink" : "text-ink-3",
                  )}
                >
                  {h.label}
                </span>
              </li>
            ))}
          </ol>
        </Shell>
      </div>
    </section>
  );
}
