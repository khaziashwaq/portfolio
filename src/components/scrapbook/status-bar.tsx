"use client";

import { useSyncExternalStore } from "react";
import { Braces, CircleCheck, CircleX, GitBranch, GitCommitHorizontal, Timer } from "lucide-react";

/** Seconds from navigation start to the end of the load event, for this visitor. */
function subscribeLoad(onChange: () => void) {
  if (document.readyState === "complete") return () => {};
  // loadEventEnd is only set once every load handler has finished.
  const onLoad = () => window.setTimeout(onChange, 0);
  window.addEventListener("load", onLoad);
  return () => window.removeEventListener("load", onLoad);
}

function readLoad() {
  const nav = performance.getEntriesByType("navigation")[0] as
    | PerformanceNavigationTiming
    | undefined;
  return nav && nav.loadEventEnd > 0 ? (nav.loadEventEnd / 1000).toFixed(2) : null;
}

const item = "inline-flex items-center gap-1";
const icon = "size-3.5 shrink-0";

/**
 * The page's footer as VS Code's status bar: source control on the left, the
 * page's own facts on the right. Every item is true of this build or this visit.
 */
export function StatusBar({
  branch,
  commit,
  builtOn,
  typeChecked,
}: {
  branch: string | null;
  commit: string | null;
  builtOn: string;
  /** Production builds fail on type errors, so they can say "0"; dev can't. */
  typeChecked: boolean;
}) {
  const loaded = useSyncExternalStore(subscribeLoad, readLoad, () => null);

  return (
    <div className="flex flex-wrap items-center justify-between gap-x-6 gap-y-1 font-mono text-[11px] text-ink-3">
      <ul aria-label="Source" className="flex flex-wrap items-center gap-x-4 gap-y-1">
        {branch ? (
          <li className={item}>
            <GitBranch className={icon} aria-hidden="true" />
            <span className="sr-only">Branch </span>
            {branch}
          </li>
        ) : null}
        {commit ? (
          <li className={item}>
            <GitCommitHorizontal className={icon} aria-hidden="true" />
            <span className="sr-only">Commit </span>
            <span className="text-ink-2">{commit}</span>
          </li>
        ) : null}
        {typeChecked ? (
          <li className={item} title="TypeScript errors in this build">
            <CircleX className={icon} aria-hidden="true" />0
            <span className="sr-only"> TypeScript errors</span>
          </li>
        ) : null}
      </ul>
      <ul aria-label="This page" className="flex flex-wrap items-center gap-x-4 gap-y-1">
        {loaded ? (
          <li className={item}>
            <Timer className={icon} aria-hidden="true" />
            Loaded in {loaded}s
          </li>
        ) : null}
        <li className={item}>
          <CircleCheck className={icon} aria-hidden="true" />
          WCAG 2.2 AA · axe-checked
        </li>
        <li>Built {builtOn}</li>
        <li className={item}>
          <Braces className={icon} aria-hidden="true" />
          TypeScript JSX
        </li>
      </ul>
    </div>
  );
}
