"use client";

import { useEffect, useState } from "react";

/**
 * Opening curtain: the altimeter calibrates 0 → 2200 m, then the sheet lifts.
 * Lifting is pure CSS (.intro-curtain) so it works without JS; return visits
 * and reduced-motion users never see it (see the inline script in layout).
 */
export function Intro() {
  const [meters, setMeters] = useState(0);

  useEffect(() => {
    if (document.documentElement.classList.contains("intro-seen")) return;
    const start = performance.now();
    const duration = 1150;
    let raf = 0;
    const tick = (t: number) => {
      const p = Math.min(1, (t - start) / duration);
      const eased = 1 - Math.pow(1 - p, 3);
      setMeters(Math.round(eased * 2200));
      if (p < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, []);

  return (
    <div
      aria-hidden="true"
      className="intro-curtain fixed inset-0 z-[95] flex flex-col justify-between bg-ink p-5 text-paper sm:p-8"
    >
      <div className="flex justify-between font-mono text-[11px] uppercase tracking-[0.2em] text-fog">
        <span>The Ascent Almanac</span>
        <span>Calibrating altimeter</span>
      </div>
      <div className="flex items-end justify-between gap-6">
        <p className="font-display text-[22vw] leading-[0.8] tabular-nums tracking-[-0.04em] sm:text-[16vw]" style={{ fontVariationSettings: '"wdth" 70, "wght" 800' }}>
          {String(meters).padStart(4, "0")}
        </p>
        <p className="pb-3 font-serif text-3xl italic text-signal sm:text-5xl">m</p>
      </div>
      <div className="h-px w-full bg-white/15">
        <div className="h-px bg-signal" style={{ width: `${(meters / 2200) * 100}%` }} />
      </div>
    </div>
  );
}
