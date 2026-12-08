"use client";

import { useEffect, useRef, useState } from "react";
import { Check, Copy } from "lucide-react";
import { cn } from "@/lib/utils";

type State = "idle" | "copied" | "failed";

export function CopyEmail({
  email,
  className,
}: {
  email: string;
  className?: string;
}) {
  const [state, setState] = useState<State>("idle");
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => () => {
    if (timer.current) clearTimeout(timer.current);
  }, []);

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(email);
      setState("copied");
    } catch {
      setState("failed");
    }
    if (timer.current) clearTimeout(timer.current);
    timer.current = setTimeout(() => setState("idle"), 2400);
  };

  return (
    <>
      <button
        type="button"
        onClick={copy}
        className={cn(
          "inline-flex min-h-12 items-center gap-2 rounded-[4px] border-[1.5px] border-ink bg-card px-5 font-medium swatch-hover transition-colors hover:bg-hazard",
          state === "copied" && "swatch bg-olive hover:bg-olive",
          className,
        )}
      >
        {state === "copied" ? (
          <Check className="size-4" aria-hidden="true" />
        ) : (
          <Copy className="size-4" aria-hidden="true" />
        )}
        {state === "copied" ? "Copied" : "Copy email"}
      </button>
      <span role="status" className="sr-only">
        {state === "copied"
          ? `${email} copied to clipboard`
          : state === "failed"
            ? `Couldn't copy. The address is ${email}`
            : ""}
      </span>
      {state === "failed" ? (
        <p className="w-full text-sm text-ink-2">
          Couldn&apos;t reach the clipboard. The address is{" "}
          <span className="font-medium text-ink">{email}</span>.
        </p>
      ) : null}
    </>
  );
}
