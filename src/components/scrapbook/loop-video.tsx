"use client";

import { useEffect, useRef, useState } from "react";
import { Pause, Play } from "lucide-react";

/** A screen recording and the still shown before it plays. */
export interface Recording {
  src: string;
  poster: string;
  width: number;
  height: number;
  alt: string;
}

/**
 * A short muted screen recording. Plays on its own only when the visitor
 * hasn't asked for reduced motion, and always has a pause/play control
 * (WCAG 2.2.2: moving content longer than five seconds must be pausable).
 */
export function LoopVideo({ media, label }: { media: Recording; label: string }) {
  const ref = useRef<HTMLVideoElement>(null);
  const [playing, setPlaying] = useState(false);

  useEffect(() => {
    const video = ref.current;
    if (!video) return;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (!reduce) {
      video.play().catch(() => {
        /* autoplay refused; the visitor can press play */
      });
    }
  }, []);

  const toggle = () => {
    const video = ref.current;
    if (!video) return;
    if (video.paused) {
      video.play().catch(() => {});
    } else {
      video.pause();
    }
  };

  return (
    <div className="relative">
      <video
        ref={ref}
        className="block h-auto w-full"
        width={media.width}
        height={media.height}
        poster={media.poster}
        muted
        loop
        playsInline
        preload="metadata"
        aria-label={media.alt}
        onPlay={() => setPlaying(true)}
        onPause={() => setPlaying(false)}
      >
        <source src={media.src} type="video/mp4" />
      </video>
      <button
        type="button"
        onClick={toggle}
        className="absolute bottom-3 right-3 inline-flex size-11 items-center justify-center rounded-full border-[1.5px] border-ink swatch-hover bg-card text-ink shadow-paper transition-colors hover:bg-hazard"
      >
        {playing ? (
          <Pause className="size-4" aria-hidden="true" />
        ) : (
          <Play className="size-4" aria-hidden="true" />
        )}
        <span className="sr-only">
          {playing ? `Pause the ${label} recording` : `Play the ${label} recording`}
        </span>
      </button>
    </div>
  );
}
