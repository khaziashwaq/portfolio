"use client";

import {
  useEffect,
  useRef,
  useState,
  type FormEvent,
  type KeyboardEvent,
  type ReactNode,
} from "react";
import { ArrowUp } from "lucide-react";
import { person, stack } from "@/content/site";
import { Folio, Magnetic, Reveal, Shell } from "./primitives";

type Line = { kind: "in" | "out"; text: ReactNode };

const LINKS: Record<string, string> = {
  github: person.links.github,
  linkedin: person.links.linkedin,
  goodreads: person.links.goodreads,
  medium: person.links.medium,
  substack: person.links.substack,
};

const SUGGESTED = [
  "help",
  "whoami",
  "email",
  "github",
  "linkedin",
  "substack",
  "stack",
  "sudo hire",
];

/** A tiny, honest terminal: every command does something real. */
function Terminal() {
  const [lines, setLines] = useState<Line[]>([
    {
      kind: "out",
      text: (
        <>
          Base camp radio. Write to{" "}
          <a
            href={`mailto:${person.email}`}
            className="text-signal underline underline-offset-4"
          >
            {person.email}
          </a>{" "}
          — or type a command below. Try `help`.
        </>
      ),
    },
  ]);
  const [value, setValue] = useState("");
  const [history, setHistory] = useState<string[]>([]);
  const [cursor, setCursor] = useState(-1);
  const scrollRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    scrollRef.current?.scrollTo({ top: scrollRef.current.scrollHeight });
  }, [lines]);

  const run = (raw: string) => {
    const cmd = raw.trim().toLowerCase();
    if (!cmd) return;
    setHistory((h) => [cmd, ...h]);
    setCursor(-1);
    const echo: Line = { kind: "in", text: cmd };

    if (cmd === "clear") {
      setLines([]);
      return;
    }

    let out: ReactNode;
    if (cmd === "help") {
      out =
        "whoami · email · github · linkedin · substack · goodreads · medium · stack · time · sudo hire · clear";
    } else if (cmd === "whoami") {
      out = `${person.name} — ${person.role.toLowerCase()} at ${person.company}, previously HSBC. Works across the stack.`;
    } else if (cmd === "email" || cmd === "mail") {
      out = (
        <>
          Opening your mail client →{" "}
          <a
            href={`mailto:${person.email}`}
            className="text-signal underline underline-offset-4"
          >
            {person.email}
          </a>
        </>
      );
      window.location.href = `mailto:${person.email}`;
    } else if (cmd in LINKS) {
      window.open(LINKS[cmd], "_blank", "noopener,noreferrer");
      out = `Opened ${LINKS[cmd].replace("https://", "")} in a new tab.`;
    } else if (cmd === "stack" || cmd === "ls stack") {
      out = stack.map((s) => s.name).join("  ");
    } else if (cmd === "time" || cmd === "date") {
      out = `It's ${new Intl.DateTimeFormat("en-GB", { hour: "2-digit", minute: "2-digit", timeZone: person.timeZone }).format(new Date())} in India (IST).`;
    } else if (
      cmd === "sudo hire" ||
      cmd === "sudo hire-me" ||
      cmd === "hire"
    ) {
      out = "Permission granted. Drafting an email…";
      window.location.href = `mailto:${person.email}?subject=${encodeURIComponent("Let's build something")}`;
    } else if (cmd.startsWith("rm ")) {
      out = "Nice try. Nothing gets deleted at base camp.";
    } else {
      out = `command not found: ${cmd} — try \`help\``;
    }
    setLines((l) => [...l, echo, { kind: "out", text: out }]);
  };

  const onSubmit = (e: FormEvent) => {
    e.preventDefault();
    run(value);
    setValue("");
  };

  const onKey = (e: KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "ArrowUp" && history.length) {
      e.preventDefault();
      const next = Math.min(cursor + 1, history.length - 1);
      setCursor(next);
      setValue(history[next]);
    } else if (e.key === "ArrowDown") {
      e.preventDefault();
      const next = cursor - 1;
      setCursor(next);
      setValue(next >= 0 ? history[next] : "");
    }
  };

  return (
    <div className="on-night overflow-hidden rounded-[3px] bg-night text-paper shadow-[8px_8px_0_var(--signal)]">
      <div className="flex items-center justify-between border-b border-white/10 px-4 py-2.5 font-mono text-[10px] uppercase tracking-[0.18em] text-fog">
        <span className="flex gap-1.5" aria-hidden="true">
          <span className="h-2.5 w-2.5 rounded-full bg-signal" />
          <span className="h-2.5 w-2.5 rounded-full border border-white/30" />
          <span className="h-2.5 w-2.5 rounded-full border border-white/30" />
        </span>
        <span>visitor@almanac — zsh</span>
      </div>
      <div
        ref={scrollRef}
        className="h-64 overflow-y-auto px-4 py-4 font-mono text-[13px] leading-relaxed"
        role="log"
        aria-live="polite"
        aria-label="Terminal output"
        onClick={() => inputRef.current?.focus()}
      >
        {lines.map((l, i) => (
          <p key={i} className={l.kind === "in" ? "text-paper" : "text-fog"}>
            {l.kind === "in" && <span className="mr-2 text-signal">❯</span>}
            {l.text}
          </p>
        ))}
        <form onSubmit={onSubmit} className="flex items-center">
          <label htmlFor="term-input" className="mr-2 text-signal">
            ❯<span className="sr-only">Terminal command</span>
          </label>
          <input
            ref={inputRef}
            id="term-input"
            value={value}
            onChange={(e) => setValue(e.target.value)}
            onKeyDown={onKey}
            autoComplete="off"
            autoCapitalize="off"
            spellCheck={false}
            className="min-w-0 flex-1 bg-transparent text-paper caret-signal outline-none placeholder:text-white/30"
            placeholder="type help"
          />
        </form>
      </div>
      <div className="flex flex-wrap gap-1.5 border-t border-white/10 p-3">
        {SUGGESTED.map((c) => (
          <button
            key={c}
            type="button"
            onClick={() => run(c)}
            className="min-h-8 rounded-full border border-white/20 px-3 font-mono text-[11px] text-fog transition-colors hover:border-signal hover:text-signal"
          >
            {c}
          </button>
        ))}
      </div>
    </div>
  );
}

export function Contact() {
  return (
    <section
      id="contact"
      aria-labelledby="contact-title"
      className="relative pt-20 sm:pt-24"
    >
      <Shell>
        <Folio index="05" label="Contact" note="Base camp radio" />

        <h2 id="contact-title" className="sr-only">
          Contact
        </h2>
        <Reveal className="mx-auto mt-12 max-w-3xl">
          <Terminal />
        </Reveal>
      </Shell>

      <BackToBaseCamp />
    </section>
  );
}

/** No footer — just the way back down. */
function BackToBaseCamp() {
  return (
    <div className="mt-20 flex justify-center pb-28 md:pb-14">
      <Magnetic>
        <a
          href="#top"
          className="group inline-flex min-h-12 items-center gap-2 rounded-full border border-ink px-6 font-mono text-[11px] uppercase tracking-[0.16em] text-ink transition-colors hover:bg-ink hover:text-paper"
        >
          Back to base camp
          <ArrowUp
            className="h-4 w-4 transition-transform group-hover:-translate-y-0.5"
            aria-hidden="true"
          />
        </a>
      </Magnetic>
    </div>
  );
}
