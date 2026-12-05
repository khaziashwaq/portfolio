"use client";

import { useEffect, useLayoutEffect, useRef } from "react";
import { useMedia } from "./use-media";

const useIsoLayoutEffect =
  typeof window === "undefined" ? useEffect : useLayoutEffect;

const BASE = { wdth: 92, wght: 800 };
const NEAR = { wdth: 115, wght: 900 };
const RADIUS = 240;

/**
 * Oversized name set in a variable font. Letters widen and thicken as the
 * pointer approaches — the type "breathes" toward you. Each line is fitted to
 * its container width so the name always spans edge to edge.
 */
export function KineticName({
  text,
  className,
}: {
  text: string;
  className?: string;
}) {
  const wrapRef = useRef<HTMLDivElement>(null);
  const lineRefs = useRef<(HTMLSpanElement | null)[]>([]);
  const letterRefs = useRef<(HTMLSpanElement | null)[]>([]);
  const stacked = useMedia("(max-width: 639px)");

  const lines = stacked ? text.split(" ") : [text];

  // Fit each line to the container width.
  useIsoLayoutEffect(() => {
    const wrap = wrapRef.current;
    if (!wrap) return;
    const fit = () => {
      const target = wrap.clientWidth;
      lineRefs.current.forEach((line) => {
        if (!line) return;
        line.style.fontSize = "100px";
        const measured = line.scrollWidth;
        if (measured > 0)
          line.style.fontSize = `${(100 * target) / measured}px`;
      });
    };
    fit();
    const ro = new ResizeObserver(fit);
    ro.observe(wrap);
    document.fonts?.ready.then(fit);
    return () => ro.disconnect();
  }, [stacked]);

  // Pointer proximity → font-variation-settings, eased per letter.
  useEffect(() => {
    const reduce = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;
    const fine = window.matchMedia("(pointer: fine)").matches;
    if (reduce || !fine) return;

    const letters = letterRefs.current.filter(
      (el): el is HTMLSpanElement => !!el,
    );
    const state = letters.map(() => ({ ...BASE }));
    let px = -9999;
    let py = -9999;
    let active = false;
    let raf = 0;

    const tick = () => {
      let moving = false;
      letters.forEach((el, i) => {
        let target = BASE;
        if (active) {
          const r = el.getBoundingClientRect();
          const d = Math.hypot(
            px - (r.left + r.width / 2),
            py - (r.top + r.height / 2),
          );
          const p = Math.max(0, 1 - d / RADIUS);
          const e = p * p * (3 - 2 * p);
          // Only letters near the pointer grow; the rest keep their fitted
          // width, so the name always spans the column.
          target = {
            wdth: BASE.wdth + (NEAR.wdth - BASE.wdth) * e,
            wght: BASE.wght + (NEAR.wght - BASE.wght) * e,
          };
        }
        const s = state[i];
        s.wdth += (target.wdth - s.wdth) * 0.16;
        s.wght += (target.wght - s.wght) * 0.16;
        if (Math.abs(target.wdth - s.wdth) > 0.1) moving = true;
        el.style.fontVariationSettings = `"wdth" ${s.wdth.toFixed(1)}, "wght" ${s.wght.toFixed(0)}`;
      });
      raf = moving || active ? requestAnimationFrame(tick) : 0;
    };

    const host = wrapRef.current?.closest("section") ?? document.body;
    const onMove = (e: PointerEvent) => {
      px = e.clientX;
      py = e.clientY;
      active = true;
      if (!raf) raf = requestAnimationFrame(tick);
    };
    const onLeave = () => {
      active = false;
      if (!raf) raf = requestAnimationFrame(tick);
    };
    host.addEventListener("pointermove", onMove);
    host.addEventListener("pointerleave", onLeave);
    return () => {
      cancelAnimationFrame(raf);
      host.removeEventListener("pointermove", onMove);
      host.removeEventListener("pointerleave", onLeave);
    };
  }, [stacked]);

  // Stable per-letter indices across lines (computed during render, no ref writes).
  const offsets = lines.map((_, li) =>
    lines.slice(0, li).reduce((n, l) => n + l.length, 0),
  );

  return (
    <div ref={wrapRef} className={className} aria-hidden="true">
      {lines.map((line, li) => (
        <span
          key={`${line}-${li}`}
          ref={(el) => {
            lineRefs.current[li] = el;
          }}
          aria-hidden="true"
          className="block w-max whitespace-nowrap font-display uppercase leading-[0.8] tracking-[-0.035em]"
          style={{ fontSize: "12vw" }}
        >
          {[...line].map((ch, i) => (
            <span
              key={i}
              ref={(el) => {
                letterRefs.current[offsets[li] + i] = el;
              }}
              className="inline-block"
              style={{
                fontVariationSettings: `"wdth" ${BASE.wdth}, "wght" ${BASE.wght}`,
              }}
            >
              {ch === " " ? " " : ch}
            </span>
          ))}
        </span>
      ))}
    </div>
  );
}
