"use client";

import { useSyncExternalStore } from "react";
import { cn } from "@/lib/utils";

/*
 * A Claude Code status line: the spinner glyph, a verb, and the elapsed time,
 * which here is the real time since the current role began. The glyphs cycle
 * the way Claude Code's do (CSS only); with reduced motion it rests on ✻.
 */
const GLYPHS = ["✻", "✽", "✻", "✶", "✳", "✢", "·", "✢", "✳", "✶"];
const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

/** Whole months from the start of a "Jun 2025 — Present" period to today. */
function monthsSince(period: string): number | null {
  const m = /^([A-Z][a-z]{2}) (\d{4})/.exec(period);
  const month = m ? MONTHS.indexOf(m[1]) : -1;
  if (!m || month < 0) return null;
  const now = new Date();
  const months = (now.getFullYear() - Number(m[2])) * 12 + now.getMonth() - month;
  return months >= 0 ? months : null;
}

const noSubscribe = () => () => {};
const plural = (n: number, word: string) => `${n} ${word}${n === 1 ? "" : "s"}`;

export function ClaudeStatus({
  verb,
  since,
  className,
}: {
  verb: string;
  /** The current role's period, e.g. "Jun 2025 — Present". */
  since: string;
  className?: string;
}) {
  // Counted in the visitor's browser, so it stays true between deploys.
  const months = useSyncExternalStore(noSubscribe, () => monthsSince(since), () => null);
  const years = months === null ? 0 : Math.floor(months / 12);
  const rest = months === null ? 0 : months % 12;
  const short = [years ? `${years}y` : "", rest || !years ? `${rest}m` : ""].filter(Boolean).join(" ");
  const long = [years ? plural(years, "year") : "", rest || !years ? plural(rest, "month") : ""]
    .filter(Boolean)
    .join(", ");

  return (
    <p className={cn("claude-status flex items-center gap-1.5 font-mono text-[11px] font-medium", className)}>
      <span aria-hidden="true" className="claude-spinner">
        <span>
          {GLYPHS.map((g, i) => (
            <span key={i}>{g}</span>
          ))}
        </span>
      </span>
      <span>{verb}…</span>
      {months !== null ? (
        <>
          <span aria-hidden="true" className="text-ink-3" data-elapsed-months={months}>
            ({short})
          </span>
          <span className="sr-only">for {long}</span>
        </>
      ) : null}
    </p>
  );
}
