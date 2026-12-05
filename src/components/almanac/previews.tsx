"use client";

import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type KeyboardEvent,
} from "react";
import { AnimatePresence, LayoutGroup, motion, useInView } from "framer-motion";
import { Home, Sofa, Loader2 } from "lucide-react";
import { cn } from "@/lib/utils";
import type { PreviewKind } from "@/content/site";

/* ------------------------------------------------------------------------ */
/* KeyMuse — a playable octave with falling notes                            */
/* ------------------------------------------------------------------------ */

const WHITE = [
  { n: "C4", f: 261.63, k: "a" },
  { n: "D4", f: 293.66, k: "s" },
  { n: "E4", f: 329.63, k: "d" },
  { n: "F4", f: 349.23, k: "f" },
  { n: "G4", f: 392.0, k: "g" },
  { n: "A4", f: 440.0, k: "h" },
  { n: "B4", f: 493.88, k: "j" },
  { n: "C5", f: 523.25, k: "k" },
];
const BLACK = [
  { n: "C♯4", f: 277.18, k: "w", after: 0 },
  { n: "D♯4", f: 311.13, k: "e", after: 1 },
  { n: "F♯4", f: 369.99, k: "t", after: 3 },
  { n: "G♯4", f: 415.3, k: "y", after: 4 },
  { n: "A♯4", f: 466.16, k: "u", after: 5 },
];
// "Ode to Joy" opening (public domain) as white-key lanes: E E F G G F E D C C D E E D D
const MELODY = [2, 2, 3, 4, 4, 3, 2, 1, 0, 0, 1, 2, 2, 1, 1];

function useSynth() {
  const ctxRef = useRef<AudioContext | null>(null);
  return useCallback((freq: number) => {
    const AC =
      window.AudioContext ??
      (window as unknown as { webkitAudioContext: typeof AudioContext })
        .webkitAudioContext;
    if (!AC) return;
    const ctx = (ctxRef.current ??= new AC());
    if (ctx.state === "suspended") ctx.resume();
    const t = ctx.currentTime;
    const osc = ctx.createOscillator();
    const osc2 = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = "triangle";
    osc2.type = "sine";
    osc.frequency.value = freq;
    osc2.frequency.value = freq * 2;
    gain.gain.setValueAtTime(0, t);
    gain.gain.linearRampToValueAtTime(0.18, t + 0.01);
    gain.gain.exponentialRampToValueAtTime(0.001, t + 1.1);
    osc.connect(gain);
    osc2.connect(gain);
    gain.connect(ctx.destination);
    osc.start(t);
    osc2.start(t);
    osc.stop(t + 1.2);
    osc2.stop(t + 1.2);
  }, []);
}

function KeyMusePreview() {
  const play = useSynth();
  const [down, setDown] = useState<string | null>(null);

  const hit = (note: { n: string; f: number }) => {
    play(note.f);
    setDown(note.n);
    setTimeout(() => setDown((d) => (d === note.n ? null : d)), 160);
  };

  const onKey = (e: KeyboardEvent) => {
    const key = e.key.toLowerCase();
    const note = [...WHITE, ...BLACK].find((n) => n.k === key);
    if (note && !e.repeat && !e.metaKey && !e.ctrlKey) {
      e.preventDefault();
      hit(note);
    }
  };

  return (
    <div className="absolute inset-0 flex flex-col bg-[#f4efe4] text-ink">
      {/* Falling notes */}
      <div className="relative flex-1 overflow-hidden" aria-hidden="true">
        <div className="absolute inset-0 grid grid-cols-8">
          {WHITE.map((w) => (
            <div key={w.n} className="border-r border-ink/[0.06]" />
          ))}
        </div>
        {MELODY.map((lane, i) => (
          <span
            key={i}
            className="absolute top-0 h-10 rounded-sm bg-signal/90 motion-safe:animate-[fall_7.5s_linear_infinite]"
            style={{
              left: `calc(${(lane / 8) * 100}% + 6px)`,
              width: `calc(${100 / 8}% - 12px)`,
              animationDelay: `${i * 0.5}s`,
              transform: "translateY(-120%)",
            }}
          />
        ))}
        <div className="absolute inset-x-0 bottom-0 h-px bg-ink/40" />
      </div>

      {/* Keyboard */}
      <div
        role="group"
        aria-label="Playable piano octave. Click keys, or focus here and type A to K."
        tabIndex={0}
        onKeyDown={onKey}
        className="relative h-[38%] min-h-24 select-none"
      >
        <div className="absolute inset-0 grid grid-cols-8 gap-[3px] bg-ink p-[3px] pt-0">
          {WHITE.map((w) => (
            <button
              key={w.n}
              type="button"
              tabIndex={-1}
              onPointerDown={() => hit(w)}
              aria-label={w.n}
              className={cn(
                "flex items-end justify-center rounded-b-[4px] pb-2 font-mono text-[10px] uppercase text-ink-3 transition-colors",
                down === w.n ? "bg-signal text-ink" : "bg-paper hover:bg-white",
              )}
            >
              {w.k}
            </button>
          ))}
        </div>
        {BLACK.map((b) => (
          <button
            key={b.n}
            type="button"
            tabIndex={-1}
            onPointerDown={() => hit(b)}
            aria-label={b.n}
            className={cn(
              "absolute top-0 z-10 h-[60%] w-[7.5%] -translate-x-1/2 rounded-b-[3px] transition-colors",
              down === b.n ? "bg-signal" : "bg-ink hover:bg-night-2",
            )}
            style={{ left: `${((b.after + 1) / 8) * 100}%` }}
          />
        ))}
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------------ */
/* MoveMate — a map of homes and furniture                                   */
/* ------------------------------------------------------------------------ */

const PINS = [
  { x: 22, y: 34, kind: "home" },
  { x: 58, y: 24, kind: "sofa" },
  { x: 72, y: 58, kind: "home" },
  { x: 38, y: 66, kind: "sofa" },
  { x: 84, y: 30, kind: "sofa" },
  { x: 48, y: 44, kind: "home" },
] as const;

function MoveMatePreview() {
  const ref = useRef<HTMLDivElement>(null);
  const inView = useInView(ref, { once: true, margin: "0px 0px -20% 0px" });
  return (
    <div ref={ref} className="absolute inset-0 overflow-hidden bg-[#e9e4d8]">
      <svg
        viewBox="0 0 100 75"
        preserveAspectRatio="xMidYMid slice"
        className="absolute inset-0 h-full w-full"
        aria-hidden="true"
      >
        <path
          d="M-5 55 C 20 48, 35 62, 55 50 S 85 30, 105 38"
          fill="none"
          stroke="#b9cfd6"
          strokeWidth="5"
        />
        {Array.from({ length: 11 }, (_, i) => (
          <line
            key={`v${i}`}
            x1={i * 10 + 3}
            y1="0"
            x2={i * 10 - 4}
            y2="75"
            stroke="#141312"
            strokeOpacity="0.12"
            strokeWidth={i % 3 ? 0.3 : 0.9}
          />
        ))}
        {Array.from({ length: 8 }, (_, i) => (
          <line
            key={`h${i}`}
            x1="0"
            y1={i * 10 + 4}
            x2="100"
            y2={i * 10 + 1}
            stroke="#141312"
            strokeOpacity="0.12"
            strokeWidth={i % 3 ? 0.3 : 0.9}
          />
        ))}
        <rect
          x="60"
          y="6"
          width="16"
          height="10"
          fill="#c9d3b3"
          opacity="0.7"
        />
        <rect
          x="8"
          y="58"
          width="12"
          height="12"
          fill="#c9d3b3"
          opacity="0.7"
        />
      </svg>
      {PINS.map((p, i) => {
        const Icon = p.kind === "home" ? Home : Sofa;
        return (
          <motion.span
            key={i}
            aria-hidden="true"
            className="absolute -translate-x-1/2 -translate-y-full"
            style={{ left: `${p.x}%`, top: `${p.y}%` }}
            initial={{ y: -30, opacity: 0 }}
            animate={inView ? { y: 0, opacity: 1 } : {}}
            transition={{
              type: "spring",
              stiffness: 300,
              damping: 14,
              delay: 0.2 + i * 0.12,
            }}
          >
            <span
              className={cn(
                "flex h-9 w-9 items-center justify-center rounded-full rounded-bl-none -rotate-45 border-2 border-ink shadow-[3px_3px_0_#141312] transition-transform hover:scale-110",
                p.kind === "home" ? "bg-signal" : "bg-paper",
              )}
            >
              <Icon className="h-4 w-4 rotate-45" />
            </span>
          </motion.span>
        );
      })}
      <div
        className="absolute bottom-4 left-4 flex gap-2 font-mono text-[10px] uppercase tracking-[0.14em]"
        aria-hidden="true"
      >
        <span className="flex items-center gap-1.5 rounded-full border border-ink bg-signal px-3 py-1 text-ink">
          <Home className="h-3 w-3" /> Roommates
        </span>
        <span className="flex items-center gap-1.5 rounded-full border border-ink bg-paper px-3 py-1 text-ink">
          <Sofa className="h-3 w-3" /> Furniture
        </span>
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------------ */
/* TabMind — a messy tab strip that sorts itself                             */
/* ------------------------------------------------------------------------ */

const TAB_COLORS = [
  "#ff4f17",
  "#141312",
  "#8fa7ad",
  "#ff4f17",
  "#8fa7ad",
  "#141312",
  "#ff4f17",
  "#8fa7ad",
  "#141312",
  "#ff4f17",
  "#8fa7ad",
  "#141312",
];

function TabMindPreview() {
  const [sorted, setSorted] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  const inView = useInView(ref, { margin: "0px 0px -20% 0px" });

  useEffect(() => {
    if (
      !inView ||
      window.matchMedia("(prefers-reduced-motion: reduce)").matches
    )
      return;
    const t = setInterval(() => setSorted((s) => !s), 2600);
    return () => clearInterval(t);
  }, [inView]);

  const tabs = TAB_COLORS.map((c, i) => ({ id: i, c }));
  const order = sorted
    ? [...tabs].sort((a, b) => a.c.localeCompare(b.c))
    : tabs;

  return (
    <div
      ref={ref}
      className="absolute inset-0 flex flex-col bg-[#ebe6da] p-[6%]"
    >
      <div className="flex flex-1 flex-col overflow-hidden rounded-md border-2 border-ink bg-paper shadow-[6px_6px_0_#141312]">
        <div
          className="flex items-center gap-1.5 border-b-2 border-ink px-3 py-2"
          aria-hidden="true"
        >
          <span className="h-2.5 w-2.5 rounded-full border border-ink" />
          <span className="h-2.5 w-2.5 rounded-full border border-ink" />
          <span className="h-2.5 w-2.5 rounded-full border border-ink" />
        </div>
        <LayoutGroup>
          <div
            className="flex gap-1 border-b border-ink/20 bg-paper-2 px-2 pt-2"
            aria-hidden="true"
          >
            {order.map((t) => (
              <motion.span
                layout
                key={t.id}
                transition={{ type: "spring", stiffness: 300, damping: 26 }}
                className="flex h-7 min-w-0 flex-1 items-center gap-1 rounded-t-md border border-b-0 border-ink/25 bg-paper px-1.5"
              >
                <span
                  className="h-2.5 w-2.5 shrink-0 rounded-sm"
                  style={{ background: t.c }}
                />
                <span className="h-1 flex-1 rounded-full bg-ink/15" />
              </motion.span>
            ))}
          </div>
        </LayoutGroup>
        <div className="relative flex-1 p-[6%]">
          <AnimatePresence mode="wait">
            <motion.p
              key={String(sorted)}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              className="font-display text-[clamp(1.6rem,4vw,3.2rem)] uppercase leading-[0.9]"
              style={{ fontVariationSettings: '"wdth" 72, "wght" 800' }}
            >
              {sorted ? (
                <>
                  Three groups.
                  <br />
                  <span className="text-signal-deep">One clear head.</span>
                </>
              ) : (
                <>
                  Twelve tabs.
                  <br />
                  No idea why.
                </>
              )}
            </motion.p>
          </AnimatePresence>
        </div>
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------------ */
/* API Dev Extension — fire a request, see a response                        */
/* ------------------------------------------------------------------------ */

function ApiExtPreview() {
  const [state, setState] = useState<"idle" | "loading" | "done">("idle");
  const send = () => {
    if (state === "loading") return;
    setState("loading");
    setTimeout(() => setState("done"), 650);
  };

  return (
    <div className="absolute inset-0 flex flex-col bg-night-2 p-[6%] font-mono text-[12px] text-paper sm:text-[13px]">
      <div className="flex items-stretch gap-2">
        <span className="flex items-center rounded-sm bg-signal px-2.5 font-semibold text-ink">
          GET
        </span>
        <span className="flex min-w-0 flex-1 items-center truncate rounded-sm border border-white/15 px-3 py-2 text-fog">
          https://api.example.com/v1/health
        </span>
        <button
          type="button"
          onClick={send}
          className="flex min-h-10 items-center gap-2 rounded-sm bg-paper px-4 font-semibold uppercase tracking-[0.12em] text-ink transition-transform active:scale-95"
        >
          {state === "loading" ? (
            <Loader2 className="h-3.5 w-3.5 animate-spin" aria-hidden="true" />
          ) : null}
          Send
        </button>
      </div>
      <div
        className="mt-4 flex gap-4 border-b border-white/10 pb-2 text-[11px] uppercase tracking-[0.14em] text-fog"
        aria-hidden="true"
      >
        <span className="text-paper">Response</span>
        <span>Headers</span>
        <span>Timeline</span>
      </div>
      <div className="relative mt-4 flex-1" aria-live="polite">
        <AnimatePresence mode="wait">
          {state === "done" ? (
            <motion.pre
              key="res"
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              className="whitespace-pre-wrap leading-relaxed"
            >
              <span className="text-[#9fd3a5]">200 OK</span>
              <span className="text-fog"> · example response</span>
              {"\n\n"}
              {"{\n  "}
              <span className="text-signal">&quot;status&quot;</span>:{" "}
              <span className="text-[#9fd3a5]">&quot;ok&quot;</span>
              {",\n  "}
              <span className="text-signal">&quot;checks&quot;</span>: [
              <span className="text-[#9fd3a5]">&quot;db&quot;</span>,{" "}
              <span className="text-[#9fd3a5]">&quot;cache&quot;</span>]{"\n}"}
            </motion.pre>
          ) : (
            <motion.p
              key="idle"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="text-fog"
            >
              {state === "loading"
                ? "Sending request…"
                : "Press Send to fire the request ↑"}
            </motion.p>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------------ */
/* CalmCove — a journal page that answers your mood                          */
/* ------------------------------------------------------------------------ */

const MOODS = [
  { label: "Low", face: "M7 15c1.5-1.6 4.5-1.6 6 0" },
  { label: "Meh", face: "M7 14h6" },
  { label: "Okay", face: "M7 13.5c1.5 1 4.5 1 6 0" },
  { label: "Good", face: "M6.5 12.5c2 2.4 5 2.4 7 0" },
  { label: "Great", face: "M6 12c2 3.4 6 3.4 8 0" },
];

function CalmCovePreview() {
  const [mood, setMood] = useState(3);
  return (
    <div className="absolute inset-0 flex items-center justify-center bg-[#dfe7e1] p-[6%] text-ink">
      <div className="relative flex h-full w-full max-w-md flex-col rounded-[4px] border-2 border-ink bg-paper p-5 shadow-[6px_6px_0_#141312] sm:p-6">
        <p className="font-mono text-[10px] uppercase tracking-[0.16em] text-ink-3">
          Today&apos;s entry
        </p>
        <p className="mt-2 font-serif text-2xl italic leading-tight sm:text-3xl">
          How are you, really?
        </p>
        <div
          className="mt-4 flex gap-2"
          role="radiogroup"
          aria-label="Pick a mood"
        >
          {MOODS.map((m, i) => (
            <button
              key={m.label}
              type="button"
              role="radio"
              aria-checked={mood === i}
              aria-label={m.label}
              onClick={() => setMood(i)}
              className={cn(
                "flex h-10 w-10 items-center justify-center rounded-full border-2 border-ink transition-all duration-300",
                mood === i
                  ? "scale-110 bg-signal"
                  : "bg-paper hover:bg-paper-2",
              )}
            >
              <svg viewBox="0 0 20 20" className="h-6 w-6" aria-hidden="true">
                <circle cx="7" cy="8.5" r="1.1" fill="currentColor" />
                <circle cx="13" cy="8.5" r="1.1" fill="currentColor" />
                <path
                  d={m.face}
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.6"
                  strokeLinecap="round"
                />
              </svg>
            </button>
          ))}
        </div>
        <div className="mt-5 space-y-2.5" aria-hidden="true">
          {[92, 78, 85, 40].map((w, i) => (
            <span
              key={i}
              className="block h-1.5 rounded-full bg-ink/12"
              style={{ width: `${w}%` }}
            />
          ))}
        </div>
        <div className="mt-auto pt-4" aria-live="polite">
          <AnimatePresence mode="wait">
            <motion.div
              key={mood}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -6 }}
              transition={{ duration: 0.35 }}
              className="flex items-start gap-3 rounded-[4px] bg-ink p-3 text-paper"
            >
              <span className="mt-0.5 rounded-full bg-signal px-2 py-0.5 font-mono text-[9px] uppercase tracking-[0.14em] text-ink">
                AI
              </span>
              <p className="text-sm leading-snug text-fog">
                Mood logged as{" "}
                <span className="text-paper">
                  {MOODS[mood].label.toLowerCase()}
                </span>{" "}
                — an insight appears here, generated from your entry.
              </p>
            </motion.div>
          </AnimatePresence>
        </div>
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------------ */
/* Glaze UI — a live sheet of real, accessible components                    */
/* ------------------------------------------------------------------------ */

function GlazeUIPreview() {
  const [on, setOn] = useState(true);
  const [checked, setChecked] = useState(false);
  const [value, setValue] = useState(64);
  const [tab, setTab] = useState(0);

  return (
    <div className="absolute inset-0 grid grid-cols-2 gap-[3%] bg-[#e6e1f0] p-[5%] text-ink">
      {/* Switch */}
      <div className="flex flex-col justify-between rounded-[4px] border-2 border-ink bg-paper p-4 shadow-[4px_4px_0_#141312]">
        <p className="font-mono text-[10px] uppercase tracking-[0.16em] text-ink-3">
          &lt;Switch /&gt;
        </p>
        <button
          type="button"
          role="switch"
          aria-checked={on}
          aria-label="Example switch"
          onClick={() => setOn((v) => !v)}
          className={cn(
            "relative h-8 w-14 rounded-full border-2 border-ink transition-colors",
            on ? "bg-signal" : "bg-paper-2",
          )}
        >
          <motion.span
            layout
            transition={{ type: "spring", stiffness: 500, damping: 30 }}
            className={cn(
              "absolute top-0.5 h-6 w-6 rounded-full border-2 border-ink bg-paper",
              on ? "right-0.5" : "left-0.5",
            )}
          />
        </button>
      </div>
      {/* Checkbox */}
      <div className="flex flex-col justify-between rounded-[4px] border-2 border-ink bg-paper p-4 shadow-[4px_4px_0_#141312]">
        <p className="font-mono text-[10px] uppercase tracking-[0.16em] text-ink-3">
          &lt;Checkbox /&gt;
        </p>
        <label className="flex cursor-pointer items-center gap-3 text-sm font-medium">
          <input
            type="checkbox"
            checked={checked}
            onChange={(e) => setChecked(e.target.checked)}
            className="peer sr-only"
          />
          <span className="flex h-6 w-6 items-center justify-center rounded-[3px] border-2 border-ink bg-paper transition-colors peer-checked:bg-ink peer-focus-visible:outline peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-signal-deep">
            <svg
              viewBox="0 0 16 16"
              className={cn(
                "h-4 w-4 text-paper transition-opacity",
                checked ? "opacity-100" : "opacity-0",
              )}
              aria-hidden="true"
            >
              <path
                d="M3 8.5l3 3 7-7"
                fill="none"
                stroke="currentColor"
                strokeWidth="2.2"
              />
            </svg>
          </span>
          Ship it
        </label>
      </div>
      {/* Slider */}
      <div className="flex flex-col justify-between rounded-[4px] border-2 border-ink bg-paper p-4 shadow-[4px_4px_0_#141312]">
        <p className="flex justify-between font-mono text-[10px] uppercase tracking-[0.16em] text-ink-3">
          &lt;Slider /&gt;{" "}
          <span className="tabular-nums text-ink">{value}</span>
        </p>
        <input
          type="range"
          min={0}
          max={100}
          value={value}
          onChange={(e) => setValue(Number(e.target.value))}
          aria-label="Example slider"
          className="w-full accent-[#ff4f17]"
        />
      </div>
      {/* Tabs */}
      <div className="flex flex-col justify-between rounded-[4px] border-2 border-ink bg-paper p-4 shadow-[4px_4px_0_#141312]">
        <p className="font-mono text-[10px] uppercase tracking-[0.16em] text-ink-3">
          &lt;Tabs /&gt;
        </p>
        <div
          className="flex rounded-full border-2 border-ink p-0.5"
          role="tablist"
          aria-label="Example tabs"
        >
          {["One", "Two", "Three"].map((t, i) => (
            <button
              key={t}
              type="button"
              role="tab"
              aria-selected={tab === i}
              onClick={() => setTab(i)}
              className="relative flex-1 rounded-full py-1 text-xs font-medium"
            >
              {tab === i && (
                <motion.span
                  layoutId="glaze-tab"
                  className="absolute inset-0 rounded-full bg-ink"
                  transition={{ type: "spring", stiffness: 500, damping: 34 }}
                />
              )}
              <span className={cn("relative", tab === i && "text-paper")}>
                {t}
              </span>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------------ */
/* Research — two rankings fused with Reciprocal Rank Fusion                 */
/* ------------------------------------------------------------------------ */

const DENSE = ["D3", "D1", "D5", "D2"];
const SPARSE = ["D1", "D4", "D3", "D6"];
const K = 60;

function fuse() {
  const score = new Map<string, number>();
  [DENSE, SPARSE].forEach((list) =>
    list.forEach((d, r) => score.set(d, (score.get(d) ?? 0) + 1 / (K + r + 1))),
  );
  return [...score.entries()].sort((a, b) => b[1] - a[1]).slice(0, 4);
}

function ResearchPreview() {
  const fused = fuse();
  const [hover, setHover] = useState<string | null>(null);
  const col = (title: string, items: string[]) => (
    <div className="flex flex-col gap-2">
      <p className="font-mono text-[10px] uppercase tracking-[0.16em] text-fog">
        {title}
      </p>
      {items.map((d, i) => (
        <button
          key={d}
          type="button"
          onMouseEnter={() => setHover(d)}
          onMouseLeave={() => setHover(null)}
          onFocus={() => setHover(d)}
          onBlur={() => setHover(null)}
          className={cn(
            "flex items-center justify-between rounded-[3px] border px-3 py-2 font-mono text-xs transition-colors",
            hover === d
              ? "border-signal bg-signal text-ink"
              : "border-white/20 text-paper",
          )}
        >
          <span className="text-fog">#{i + 1}</span>
          {d}
        </button>
      ))}
    </div>
  );

  return (
    <div className="absolute inset-0 flex flex-col bg-night-2 p-[6%] pt-12 text-paper">
      <div className="grid flex-1 grid-cols-3 gap-4">
        {col("Transformer", DENSE)}
        {col("BM25", SPARSE)}
        <div className="flex flex-col gap-2">
          <p className="font-mono text-[10px] uppercase tracking-[0.16em] text-signal">
            Fused · RRF
          </p>
          {fused.map(([d, sc], i) => (
            <motion.div
              key={d}
              initial={{ opacity: 0, x: 12 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
              transition={{ delay: 0.3 + i * 0.12 }}
              className={cn(
                "flex items-center justify-between rounded-[3px] border px-3 py-2 font-mono text-xs transition-colors",
                hover === d
                  ? "border-signal bg-signal text-ink"
                  : "border-signal/60 text-paper",
              )}
            >
              <span>{d}</span>
              <span
                className={cn(
                  "tabular-nums",
                  hover === d ? "text-ink" : "text-fog",
                )}
              >
                {sc.toFixed(4)}
              </span>
            </motion.div>
          ))}
        </div>
      </div>
      <p className="mt-4 border-t border-white/10 pt-3 font-mono text-[11px] text-fog">
        score(d) = Σ 1 / (k + rank(d)), k = {K} · hover a document to trace it
      </p>
    </div>
  );
}

export const PREVIEW_CURSOR: Record<PreviewKind, string> = {
  keymuse: "Play",
  movemate: "Explore",
  tabmind: "Watch",
  apiext: "Send",
  calmcove: "Journal",
  glazeui: "Try",
  research: "Trace",
};

export function Preview({ kind }: { kind: PreviewKind }) {
  switch (kind) {
    case "keymuse":
      return <KeyMusePreview />;
    case "movemate":
      return <MoveMatePreview />;
    case "tabmind":
      return <TabMindPreview />;
    case "apiext":
      return <ApiExtPreview />;
    case "calmcove":
      return <CalmCovePreview />;
    case "glazeui":
      return <GlazeUIPreview />;
    case "research":
      return <ResearchPreview />;
  }
}
