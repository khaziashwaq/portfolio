"use client";

import { useEffect } from "react";
import {
  motion,
  useMotionValue,
  useReducedMotion,
  useSpring,
} from "framer-motion";
import { person } from "@/content/site";
import { PORTRAIT_SHARDS, PORTRAIT_VIEWBOX } from "./portrait-data";

const [, , VW, VH] = PORTRAIT_VIEWBOX.split(" ").map(Number);
const CX = VW / 2;
const CY = VH / 2;

/** Deterministic pseudo-random in [-1, 1] — identical on server and client. */
const rand = (i: number, salt: number) => {
  const v = Math.sin(i * 12.9898 + salt * 78.233) * 43758.5453;
  return (v - Math.floor(v)) * 2 - 1;
};

const SHARDS = PORTRAIT_SHARDS.map((s, i) => {
  const dx = s.x - CX;
  const dy = s.y - CY;
  const dist = Math.hypot(dx, dy) || 1;
  const ux = dx / dist;
  const uy = dy / dist;
  return {
    ...s,
    // assemble: fly in from a scattered position, centre shards first
    fromX: ux * (30 + Math.abs(rand(i, 1)) * 50) + rand(i, 2) * 12,
    fromY: uy * (30 + Math.abs(rand(i, 3)) * 50) + rand(i, 4) * 12,
    fromR: rand(i, 5) * 70,
    delay: (dist / Math.hypot(CX, CY)) * 0.7 + Math.abs(rand(i, 6)) * 0.25,
    // hover: a real scatter — shards fly outward and tumble
    hx: ux * (12 + Math.abs(rand(i, 7)) * 26) + rand(i, 9) * 6,
    hy: uy * (12 + Math.abs(rand(i, 8)) * 26) + rand(i, 10) * 6,
    hr: rand(i, 11) * 55,
    // outer shards leave first on hover and return last
    lag: Math.round((dist / Math.hypot(CX, CY)) * 140),
  };
});

/**
 * The low-poly portrait (public/me.svg), rendered inline so every shard can
 * move: it assembles itself on load, breaks into an exploded view on hover,
 * and drifts gently against the pointer.
 */
export function AnimatedPortrait({ delay = 0 }: { delay?: number }) {
  const reduce = useReducedMotion();
  const mx = useSpring(useMotionValue(0), { stiffness: 60, damping: 18 });
  const my = useSpring(useMotionValue(0), { stiffness: 60, damping: 18 });

  useEffect(() => {
    if (reduce || !window.matchMedia("(pointer: fine)").matches) return;
    const onMove = (e: PointerEvent) => {
      mx.set((e.clientX / window.innerWidth - 0.5) * -18);
      my.set((e.clientY / window.innerHeight - 0.5) * -10);
    };
    window.addEventListener("pointermove", onMove, { passive: true });
    return () => window.removeEventListener("pointermove", onMove);
  }, [reduce, mx, my]);

  return (
    <motion.figure style={{ x: mx, y: my }} className="group relative">
      <svg
        viewBox={PORTRAIT_VIEWBOX}
        className="h-[min(44vh,340px)] w-auto overflow-visible sm:h-[min(58vh,460px)]"
        role="img"
        aria-label={`Illustrated portrait of ${person.name}`}
      >
        {SHARDS.map((s, i) => (
          <g
            key={i}
            className={(s.backdrop
              ? [
                  // the dark silhouette behind the face: fade it away rather
                  // than scatter it, and bring it back once the face has
                  // re-assembled on top of it
                  "[transition-property:opacity] duration-500 delay-500",
                  "motion-safe:group-hover:opacity-0 motion-safe:group-hover:delay-0 motion-safe:group-hover:duration-300",
                ]
              : [
                  // coming back together: slower, with a springy overshoot
                  "duration-[1100ms] ease-[cubic-bezier(0.34,1.4,0.64,1)] [transition-property:transform]",
                  "[transform-box:fill-box] [transform-origin:center]",
                  // scattering: quick and decisive
                  "motion-safe:group-hover:duration-[650ms] motion-safe:group-hover:ease-[cubic-bezier(0.16,1,0.3,1)]",
                  "motion-safe:group-hover:[transform:translate(var(--hx),var(--hy))_rotate(var(--hr))]",
                ]
            ).join(" ")}
            style={
              {
                "--hx": `${s.hx}px`,
                "--hy": `${s.hy}px`,
                "--hr": `${s.hr}deg`,
                ...(s.backdrop ? {} : { transitionDelay: `${s.lag}ms` }),
              } as React.CSSProperties
            }
          >
            <motion.path
              d={s.d}
              fill={s.fill}
              stroke={s.stroke}
              strokeWidth={s.sw}
              style={{ transformBox: "fill-box", transformOrigin: "center" }}
              initial={
                reduce
                  ? false
                  : {
                      opacity: 0,
                      x: s.fromX,
                      y: s.fromY,
                      rotate: s.fromR,
                      scale: 0.4,
                    }
              }
              animate={{ opacity: 1, x: 0, y: 0, rotate: 0, scale: 1 }}
              transition={{
                duration: 1.1,
                delay: delay + s.delay,
                ease: [0.16, 1, 0.3, 1],
              }}
            />
          </g>
        ))}
      </svg>
      <figcaption className="sr-only">
        {person.name}, {person.role} at {person.company}
      </figcaption>
    </motion.figure>
  );
}
