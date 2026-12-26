"use client";

import { useRef, useState } from "react";
import Image from "next/image";
import { Play, X } from "lucide-react";
import { cn } from "@/lib/utils";

/**
 * A 9:16 cover with a play button. Pressing it opens the video, with sound and
 * the browser's own controls, in a dialog. The video file is only requested then.
 */
export function VideoFrame({
  src,
  poster,
  name,
  sizes,
  priority = false,
  className,
}: {
  src: string;
  poster: string | null;
  /** Names the button and the dialog: "Play the <name> video". */
  name: string;
  sizes: string;
  priority?: boolean;
  className?: string;
}) {
  const dialog = useRef<HTMLDialogElement>(null);
  const [open, setOpen] = useState(false);

  const show = () => {
    setOpen(true);
    dialog.current?.showModal();
  };

  return (
    <>
      <button
        type="button"
        onClick={show}
        className={cn(
          "group relative block aspect-[9/16] w-full cursor-pointer overflow-hidden rounded-[10px] border-[1.5px] border-ink bg-black shadow-paper",
          className,
        )}
      >
        {poster ? (
          <Image
            src={poster}
            alt=""
            fill
            sizes={sizes}
            loading={priority ? "eager" : "lazy"}
            className="object-cover transition-transform duration-500 ease-out-expo group-hover:scale-[1.03] motion-reduce:transition-none motion-reduce:group-hover:scale-100"
          />
        ) : (
          // No still yet: the video's own first frame.
          <video src={src} muted playsInline preload="metadata" tabIndex={-1} aria-hidden="true" className="size-full object-cover" />
        )}
        <span className="swatch absolute bottom-3 left-3 grid size-12 place-items-center rounded-full border-[1.5px] border-[#151515] bg-white transition-colors group-hover:bg-hazard">
          <Play className="size-5 translate-x-px fill-current" aria-hidden="true" />
        </span>
        <span className="sr-only">Play the {name} video</span>
      </button>

      <dialog
        ref={dialog}
        aria-label={`${name} video`}
        onClose={() => setOpen(false)}
        // A click on the dialog itself, not on what it holds, is a click outside the video.
        onClick={(e) => e.target === e.currentTarget && e.currentTarget.close()}
        className="term m-auto max-h-none max-w-none overflow-visible rounded-[10px] bg-transparent p-0 backdrop:bg-black/85"
      >
        {open ? (
          <div className="relative">
            <video
              src={src}
              poster={poster ?? undefined}
              controls
              autoPlay
              playsInline
              className="block aspect-[9/16] h-[min(86dvh,163vw)] rounded-[10px] bg-black"
            />
            <button
              type="button"
              onClick={() => dialog.current?.close()}
              className="absolute right-2 top-2 grid size-11 cursor-pointer place-items-center rounded-full border-[1.5px] border-ink bg-card text-ink"
            >
              <X className="size-5" aria-hidden="true" />
              <span className="sr-only">Close video</span>
            </button>
          </div>
        ) : null}
      </dialog>
    </>
  );
}
