"use client";

import { useEffect, useRef, useState } from "react";
import { useMedia } from "./use-media";
import { motion, useMotionValue, useSpring } from "framer-motion";

/**
 * A difference-blended ring that trails the pointer. It grows over links and
 * shows a label over elements marked `data-cursor="Label"`. Mouse-only; the
 * native cursor stays visible, so nothing is lost if this never mounts.
 */
export function Cursor() {
  const fine = useMedia("(pointer: fine)");
  const reduce = useMedia("(prefers-reduced-motion: reduce)");
  const enabled = fine && !reduce;
  const [mode, setMode] = useState<"idle" | "link" | "label">("idle");
  const [label, setLabel] = useState("");
  const [visible, setVisible] = useState(false);
  const x = useMotionValue(-100);
  const y = useMotionValue(-100);
  const sx = useSpring(x, { stiffness: 500, damping: 40, mass: 0.5 });
  const sy = useSpring(y, { stiffness: 500, damping: 40, mass: 0.5 });
  const labelRef = useRef("");

  useEffect(() => {
    if (!enabled) return;

    const onMove = (e: PointerEvent) => {
      if (e.pointerType !== "mouse") return;
      x.set(e.clientX);
      y.set(e.clientY);
      setVisible(true);
    };
    const onOver = (e: PointerEvent) => {
      const t = e.target as HTMLElement | null;
      const labelled = t?.closest<HTMLElement>("[data-cursor]");
      if (labelled) {
        const text = labelled.dataset.cursor ?? "";
        if (labelRef.current !== text) {
          labelRef.current = text;
          setLabel(text);
        }
        setMode("label");
        return;
      }
      setMode(t?.closest("a, button, [role='tab'], input, label") ? "link" : "idle");
    };
    const onLeaveDoc = () => setVisible(false);

    window.addEventListener("pointermove", onMove, { passive: true });
    window.addEventListener("pointerover", onOver, { passive: true });
    document.documentElement.addEventListener("pointerleave", onLeaveDoc);
    return () => {
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("pointerover", onOver);
      document.documentElement.removeEventListener("pointerleave", onLeaveDoc);
    };
  }, [enabled, x, y]);

  if (!enabled) return null;

  const size = mode === "label" ? 92 : mode === "link" ? 46 : 22;

  return (
    <motion.div
      aria-hidden="true"
      className="pointer-events-none fixed left-0 top-0 z-[99] mix-blend-difference"
      style={{ x: sx, y: sy }}
    >
      <motion.div
        className="flex -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full border border-white"
        animate={{
          width: size,
          height: size,
          opacity: visible ? 1 : 0,
          backgroundColor: mode === "label" ? "rgba(255,255,255,1)" : "rgba(255,255,255,0)",
        }}
        transition={{ type: "spring", stiffness: 400, damping: 30 }}
      >
        {mode === "label" && (
          <span className="font-mono text-[10px] uppercase tracking-[0.18em] text-black">
            {label}
          </span>
        )}
      </motion.div>
    </motion.div>
  );
}
