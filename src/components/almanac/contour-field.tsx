"use client";

import { useEffect, useRef } from "react";

/**
 * Live topographic map. A value-noise heightfield is traced into contour lines
 * with marching squares; the pointer raises a summit that the lines bend
 * around. ~30fps, paused off-screen / in background tabs, static frame under
 * reduced motion. No dependencies.
 */

function makeNoise(seed = 7) {
  const p = new Uint8Array(512);
  const base = Array.from({ length: 256 }, (_, i) => i);
  let s = seed;
  for (let i = 255; i > 0; i--) {
    s = (s * 16807) % 2147483647;
    const j = s % (i + 1);
    [base[i], base[j]] = [base[j], base[i]];
  }
  for (let i = 0; i < 512; i++) p[i] = base[i & 255];
  const hash = (i: number, j: number) => p[(p[i & 255] + j) & 255] / 255;
  const fade = (t: number) => t * t * (3 - 2 * t);

  const noise = (x: number, y: number) => {
    const xi = Math.floor(x);
    const yi = Math.floor(y);
    const u = fade(x - xi);
    const v = fade(y - yi);
    const a = hash(xi, yi);
    const b = hash(xi + 1, yi);
    const c = hash(xi, yi + 1);
    const d = hash(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  };

  return (x: number, y: number) =>
    noise(x, y) * 0.62 + noise(x * 2.1, y * 2.1) * 0.27 + noise(x * 4.3, y * 4.3) * 0.11;
}

export function ContourField({ className }: { className?: string }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    const host = canvas?.parentElement;
    if (!canvas || !host) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const fbm = makeNoise(11);
    const mono =
      getComputedStyle(document.documentElement).getPropertyValue("--font-jetbrains-mono").trim() ||
      "ui-monospace, monospace";

    let w = 0;
    let h = 0;
    let cell = 14;
    let cols = 0;
    let rows = 0;
    let field = new Float32Array(0);
    let visible = true;
    let raf = 0;
    let last = 0;

    const pointer = { x: 0, y: 0, tx: 0, ty: 0, s: 0, ts: 0 };

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const r = host.getBoundingClientRect();
      w = r.width;
      h = r.height;
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
      canvas.style.width = `${w}px`;
      canvas.style.height = `${h}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      cell = w < 640 ? 18 : 14;
      cols = Math.ceil(w / cell) + 1;
      rows = Math.ceil(h / cell) + 1;
      field = new Float32Array(cols * rows);
      if (!pointer.tx) {
        pointer.tx = pointer.x = w * 0.72;
        pointer.ty = pointer.y = h * 0.42;
      }
      draw(0);
    };

    const draw = (t: number) => {
      const time = t * 0.000035;
      const scale = 0.0021;
      const radius = Math.max(140, Math.min(w, h) * 0.22);
      const twoR2 = 2 * radius * radius;

      for (let j = 0; j < rows; j++) {
        for (let i = 0; i < cols; i++) {
          const x = i * cell;
          const y = j * cell;
          let v = fbm(x * scale + time, y * scale - time * 0.6);
          if (pointer.s > 0.001) {
            const dx = x - pointer.x;
            const dy = y - pointer.y;
            v += pointer.s * 0.5 * Math.exp(-(dx * dx + dy * dy) / twoR2);
          }
          field[j * cols + i] = v;
        }
      }

      ctx.clearRect(0, 0, w, h);
      ctx.lineJoin = "round";

      const step = 0.042;
      for (let L = 0.16, n = 0; L < 1.25; L += step, n++) {
        const summit = L > 0.86;
        const major = n % 4 === 0;
        ctx.beginPath();
        for (let j = 0; j < rows - 1; j++) {
          for (let i = 0; i < cols - 1; i++) {
            const a = field[j * cols + i];
            const b = field[j * cols + i + 1];
            const c = field[(j + 1) * cols + i + 1];
            const d = field[(j + 1) * cols + i];
            const idx = (a > L ? 8 : 0) | (b > L ? 4 : 0) | (c > L ? 2 : 0) | (d > L ? 1 : 0);
            if (idx === 0 || idx === 15) continue;

            const x0 = i * cell;
            const y0 = j * cell;
            const top = () => [x0 + (cell * (L - a)) / (b - a), y0] as const;
            const right = () => [x0 + cell, y0 + (cell * (L - b)) / (c - b)] as const;
            const bottom = () => [x0 + (cell * (L - d)) / (c - d), y0 + cell] as const;
            const left = () => [x0, y0 + (cell * (L - a)) / (d - a)] as const;
            const seg = (p: readonly [number, number], q: readonly [number, number]) => {
              ctx.moveTo(p[0], p[1]);
              ctx.lineTo(q[0], q[1]);
            };

            switch (idx) {
              case 1: case 14: seg(left(), bottom()); break;
              case 2: case 13: seg(bottom(), right()); break;
              case 3: case 12: seg(left(), right()); break;
              case 4: case 11: seg(top(), right()); break;
              case 6: case 9: seg(top(), bottom()); break;
              case 7: case 8: seg(top(), left()); break;
              case 5: seg(top(), right()); seg(left(), bottom()); break;
              case 10: seg(top(), left()); seg(bottom(), right()); break;
            }
          }
        }
        if (summit) {
          ctx.strokeStyle = `rgba(255, 79, 23, ${0.55 + Math.min(0.4, (L - 0.86) * 2)})`;
          ctx.lineWidth = 1.2;
        } else {
          ctx.strokeStyle = major ? "rgba(20, 19, 18, 0.30)" : "rgba(20, 19, 18, 0.12)";
          ctx.lineWidth = major ? 1 : 0.75;
        }
        ctx.stroke();
      }

      // Spot height at the summit, cartographer-style.
      if (pointer.s > 0.5) {
        const i = Math.min(cols - 1, Math.max(0, Math.round(pointer.x / cell)));
        const j = Math.min(rows - 1, Math.max(0, Math.round(pointer.y / cell)));
        const elevation = Math.round(field[j * cols + i] * 2000);
        ctx.globalAlpha = (pointer.s - 0.5) * 2;
        ctx.fillStyle = "#141312";
        ctx.font = `500 11px ${mono}`;
        ctx.fillText(`▲ ${elevation} m`, pointer.x + 14, pointer.y - 12);
        ctx.globalAlpha = 1;
      }
    };

    const loop = (t: number) => {
      raf = requestAnimationFrame(loop);
      if (!visible || t - last < 33) return; // ~30fps is plenty for drifting terrain
      last = t;
      pointer.x += (pointer.tx - pointer.x) * 0.14;
      pointer.y += (pointer.ty - pointer.y) * 0.14;
      pointer.s += (pointer.ts - pointer.s) * 0.08;
      draw(t);
    };

    const onMove = (e: PointerEvent) => {
      const r = host.getBoundingClientRect();
      const inside =
        e.clientX >= r.left && e.clientX <= r.right && e.clientY >= r.top && e.clientY <= r.bottom;
      pointer.tx = e.clientX - r.left;
      pointer.ty = e.clientY - r.top;
      pointer.ts = inside ? 1 : 0;
    };
    const onLeave = () => (pointer.ts = 0);

    const ro = new ResizeObserver(resize);
    ro.observe(host);
    const io = new IntersectionObserver(([entry]) => (visible = entry.isIntersecting));
    io.observe(host);
    const onVisibility = () => (visible = document.visibilityState === "visible");

    resize();
    if (!reduce) {
      window.addEventListener("pointermove", onMove, { passive: true });
      document.addEventListener("pointerleave", onLeave);
      document.addEventListener("visibilitychange", onVisibility);
      raf = requestAnimationFrame(loop);
    }

    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
      io.disconnect();
      window.removeEventListener("pointermove", onMove);
      document.removeEventListener("pointerleave", onLeave);
      document.removeEventListener("visibilitychange", onVisibility);
    };
  }, []);

  return <canvas ref={canvasRef} className={className} aria-hidden="true" />;
}
