import type { CSSProperties, ReactNode } from "react";
import { ArrowUpRight } from "lucide-react";
import { cn } from "@/lib/utils";

/** Field-kit swatches: hazard yellow, safety orange, steel, olive, manila, concrete. */
export type NoteTone = "hazard" | "flare" | "steel" | "olive" | "manila" | "concrete";

export const noteBg: Record<NoteTone, string> = {
  hazard: "swatch bg-hazard",
  flare: "swatch bg-flare",
  steel: "swatch bg-steel",
  olive: "swatch bg-olive",
  manila: "swatch bg-manila",
  concrete: "swatch bg-concrete",
};

/** Page width and gutters shared by every section. */
export function Shell({
  className,
  children,
}: {
  className?: string;
  children: ReactNode;
}) {
  return (
    <div className={cn("mx-auto w-full max-w-6xl px-5 sm:px-8", className)}>
      {children}
    </div>
  );
}

/**
 * Hex-socket mounting screws in the four corners of the parent (which needs
 * `position: relative`), the way a board is bolted into a case. Each sits at
 * its own angle. Decorative. `size` and `inset` are in px.
 */
export function Screws({ size = 14, inset = 8 }: { size?: number; inset?: number }) {
  return (
    <span
      aria-hidden="true"
      className="screws"
      style={{ "--screw": `${size}px`, "--screw-inset": `${inset}px` } as CSSProperties}
    >
      <i />
      <i />
      <i />
      <i />
    </span>
  );
}

/** The black label sticker used for dates and kinds of work. */
export function Sticker({
  children,
  className,
}: {
  children: ReactNode;
  className?: string;
}) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 rounded-[3px] bg-ink px-2 py-1 font-mono text-[11px] font-medium uppercase leading-none tracking-[0.08em] text-paper tabular-nums",
        className,
      )}
    >
      {children}
    </span>
  );
}

/**
 * A container card, as Docker Desktop lists them: a title bar in a kit colour
 * with the container's name and state, then what it holds. "Running" is the
 * current role; past ones "Exited (0)", finished cleanly. Facts only.
 */
export function ContainerCard({
  name,
  state,
  tone = "concrete",
  className,
  style,
  children,
}: {
  name: string;
  state: "running" | "exited";
  tone?: NoteTone;
  className?: string;
  style?: CSSProperties;
  children: ReactNode;
}) {
  return (
    <div
      data-container={name}
      data-state={state}
      className={cn(
        "flex flex-col overflow-hidden rounded-[6px] border-[1.5px] border-ink bg-card text-ink shadow-paper",
        className,
      )}
      style={style}
    >
      <p
        className={cn(
          noteBg[tone],
          "flex flex-wrap items-center justify-between gap-x-3 gap-y-0.5 border-b-[1.5px] border-ink px-3 py-1.5 font-mono text-[11px] font-semibold leading-tight",
        )}
      >
        <span className="flex min-w-0 items-center gap-1.5">
          <span
            aria-hidden="true"
            className={cn(
              "size-2 shrink-0 rounded-full border border-ink",
              state === "running" ? "bg-run" : "bg-transparent",
            )}
          />
          <span className="sr-only">Container </span>
          {name}
        </span>
        <span className="font-medium text-ink-2">
          {state === "running" ? "Running" : "Exited (0)"}
        </span>
      </p>
      <div className="flex flex-1 flex-col p-4">{children}</div>
    </div>
  );
}

/** Pill-shaped tag, like the coloured labels on a kit case. */
export function Chip({
  tone,
  className,
  children,
}: {
  tone?: NoteTone;
  className?: string;
  children: ReactNode;
}) {
  return (
    <span
      className={cn(
        "inline-flex items-center rounded-full border-[1.5px] border-ink px-3 py-1 text-sm font-medium leading-tight text-ink",
        tone ? noteBg[tone] : "bg-card",
        className,
      )}
    >
      {children}
    </span>
  );
}

/** External link that says so to screen readers. */
export function OutLink({
  href,
  className,
  children,
}: {
  href: string;
  className?: string;
  children: ReactNode;
}) {
  return (
    <a
      href={href}
      target="_blank"
      rel="noreferrer"
      className={cn("inline-flex items-center gap-1", className)}
    >
      {children}
      <ArrowUpRight className="size-4 shrink-0" aria-hidden="true" />
      <span className="sr-only"> (opens in a new tab)</span>
    </a>
  );
}

/** Section title in the pixel display face, with a typed aside. */
export function SectionTitle({
  id,
  aside,
  children,
}: {
  id: string;
  aside?: string;
  children: ReactNode;
}) {
  return (
    <div className="flex flex-wrap items-end gap-x-6 gap-y-2">
      <h2
        id={id}
        className="font-display text-[clamp(3.25rem,9vw,6rem)] font-extrabold uppercase leading-[0.85] tracking-[-0.01em]"
      >
        {children}
      </h2>
      {aside ? (
        <p
          className="mb-2.5 font-type text-base leading-tight text-ink-2 sm:text-lg"
        >
          {aside}
        </p>
      ) : null}
    </div>
  );
}
