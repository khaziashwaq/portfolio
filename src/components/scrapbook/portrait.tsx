import type { CSSProperties } from "react";
import Image from "next/image";
import { cn } from "@/lib/utils";

/*
 * public/me.svg exactly as drawn: no pixelation, no filters, and nothing
 * behind it (the owner asked for the yellow disc to go, 2026-12-08).
 */
export function Portrait({ className, style }: { className?: string; style?: CSSProperties }) {
  return (
    <div className={cn("relative", className)} style={style}>
      <Image
        src="/me.svg"
        alt="Portrait of Ashwaq: windswept dark hair and a zip-up jacket."
        width={159}
        height={156}
        loading="eager"
        className="h-auto w-full"
      />
    </div>
  );
}
