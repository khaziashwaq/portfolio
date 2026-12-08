"use client";

import {
  useCallback,
  useEffect,
  useId,
  useMemo,
  useRef,
  useState,
  useSyncExternalStore,
} from "react";
import { Search } from "lucide-react";
import { person } from "@/content/site";
import { gmailCompose } from "@/lib/gmail";
import { applyTheme, readTheme } from "./theme-toggle";

/** Dispatch this on window to open the menu (the header button does). */
const OPEN_PALETTE = "open-command-palette";

const noSubscribe = () => () => {};
/** The shortcut as this visitor would press it; null on touch screens, where it means nothing. */
const readShortcut = () =>
  matchMedia("(hover: none)").matches
    ? null
    : /Mac|iPhone|iPad/.test(navigator.userAgent)
      ? "⌘K"
      : "Ctrl K";

/**
 * Header button, shaped like VS Code's command center: a search box naming the
 * workspace (this repo, "portfolio"), with the shortcut where there is a keyboard.
 * Hidden on phones, where it would crowd the section tabs and no shortcut applies.
 */
export function CommandMenuButton() {
  const shortcut = useSyncExternalStore(noSubscribe, readShortcut, () => "Ctrl K");
  return (
    <button
      type="button"
      onClick={() => window.dispatchEvent(new Event(OPEN_PALETTE))}
      aria-keyshortcuts={shortcut === "⌘K" ? "Meta+K" : "Control+K"}
      title="Command menu"
      className="swatch-hover hidden h-8 shrink-0 items-center gap-2 rounded-[4px] border-[1.5px] border-ink bg-card px-2 text-ink transition-colors hover:bg-hazard sm:inline-flex lg:w-56"
    >
      <Search className="size-4 shrink-0" aria-hidden="true" />
      <span className="sr-only">Open command menu</span>
      <span className="hidden flex-1 text-left font-mono text-[11px] text-ink-2 lg:inline">
        portfolio
      </span>
      {shortcut ? (
        <kbd className="rounded-[3px] border border-ink/25 px-1 py-px font-mono text-[10px] font-medium uppercase leading-none tracking-[0.06em] text-ink-2">
          {shortcut}
        </kbd>
      ) : null}
    </button>
  );
}

type Command = {
  id: string;
  label: string;
  group: "Go to" | "Action" | "Elsewhere";
  keywords?: string;
  run: () => void;
};

const SECTIONS = [
  { id: "top", label: "Top" },
  { id: "work", label: "Field work", keywords: "projects" },
  { id: "experience", label: "Deployments", keywords: "experience roles jobs" },
  { id: "stack", label: "Toolkit", keywords: "stack skills tools" },
  { id: "off-duty", label: "Off duty", keywords: "personal hobbies books reading goodreads" },
  { id: "contact", label: "Contact", keywords: "email write" },
];

/** Jump to a section and move focus to its heading, for keyboard and screen-reader users. */
function goTo(id: string) {
  const section = document.getElementById(id);
  if (!section) return;
  window.location.hash = id;
  const heading = section.querySelector<HTMLElement>("h1, h2");
  if (heading) {
    heading.tabIndex = -1;
    heading.focus({ preventScroll: true });
  }
}

function buildCommands(notify: (message: string) => void): Command[] {
  const dark = readTheme() === "dark";
  const open = (href: string) => window.open(href, "_blank", "noopener,noreferrer");

  return [
    ...SECTIONS.map(
      (s): Command => ({
        id: `go-${s.id}`,
        label: s.label,
        group: "Go to",
        keywords: s.keywords,
        run: () => goTo(s.id),
      }),
    ),
    {
      id: "copy-email",
      label: "Copy email address",
      group: "Action",
      keywords: "clipboard mail",
      run: () => {
        navigator.clipboard
          .writeText(person.email)
          .then(() => notify("Email copied"))
          .catch(() => notify(person.email));
      },
    },
    {
      id: "email",
      label: "Send an email",
      group: "Action",
      keywords: "mail gmail contact hire",
      // A new Gmail message, already addressed to me.
      run: () => open(gmailCompose(person.email)),
    },
    {
      id: "resume",
      label: "Download résumé (PDF)",
      group: "Action",
      keywords: "resume cv pdf",
      run: () => {
        const a = document.createElement("a");
        a.href = "/Ashwaq_Khazi.pdf";
        a.download = "Ashwaq_Khazi.pdf";
        a.click();
      },
    },
    {
      id: "theme",
      label: dark ? "Switch to light mode" : "Switch to dark mode",
      group: "Action",
      keywords: "theme dark light appearance",
      run: () => {
        applyTheme(dark ? "light" : "dark");
        notify(dark ? "Light mode" : "Dark mode");
      },
    },
    ...(
      [
        ["GitHub", person.links.github],
        ["LinkedIn", person.links.linkedin],
        ["Medium", person.links.medium],
        ["Substack", person.links.substack],
      ] as const
    ).map(
      ([label, href]): Command => ({
        id: `out-${label.toLowerCase()}`,
        label: `Open ${label}`,
        group: "Elsewhere",
        keywords: "profile social",
        run: () => open(href),
      }),
    ),
  ];
}

function matches(command: Command, query: string) {
  const q = query.trim().toLowerCase();
  if (!q) return true;
  const haystack = `${command.label} ${command.group} ${command.keywords ?? ""}`.toLowerCase();
  return q.split(/\s+/).every((word) => haystack.includes(word));
}

export function CommandPalette() {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const listRef = useRef<HTMLUListElement>(null);
  const returnFocus = useRef<HTMLElement | null>(null);
  const toastTimer = useRef(0);
  const ids = useId();
  const [commands, setCommands] = useState<Command[]>([]);
  const [query, setQuery] = useState("");
  const [active, setActive] = useState(0);
  const [toast, setToast] = useState("");

  const notify = useCallback((message: string) => {
    setToast(message);
    window.clearTimeout(toastTimer.current);
    toastTimer.current = window.setTimeout(() => setToast(""), 2200);
  }, []);

  const open = useCallback(() => {
    const dialog = dialogRef.current;
    if (!dialog || dialog.open) return;
    returnFocus.current = document.activeElement as HTMLElement | null;
    setCommands(buildCommands(notify));
    setQuery("");
    setActive(0);
    dialog.showModal();
  }, [notify]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && !e.altKey && e.key.toLowerCase() === "k") {
        e.preventDefault();
        if (dialogRef.current?.open) dialogRef.current.close();
        else open();
      }
    };
    window.addEventListener("keydown", onKey);
    window.addEventListener(OPEN_PALETTE, open);
    return () => {
      window.removeEventListener("keydown", onKey);
      window.removeEventListener(OPEN_PALETTE, open);
      window.clearTimeout(toastTimer.current);
    };
  }, [open]);

  const results = useMemo(() => commands.filter((c) => matches(c, query)), [commands, query]);
  const current = results.length ? Math.min(active, results.length - 1) : -1;

  // Keep the highlighted row in view while arrowing through a long list.
  useEffect(() => {
    if (current < 0) return;
    listRef.current?.children[current]?.scrollIntoView({ block: "nearest" });
  }, [current]);

  function close() {
    dialogRef.current?.close();
  }

  function run(command: Command) {
    returnFocus.current = null; // the command decides where focus goes
    close();
    // After the dialog has closed and handed focus back.
    requestAnimationFrame(() => command.run());
  }

  function onInputKey(e: React.KeyboardEvent<HTMLInputElement>) {
    if (!results.length) return;
    if (e.key === "ArrowDown" || e.key === "ArrowUp") {
      e.preventDefault();
      const step = e.key === "ArrowDown" ? 1 : -1;
      setActive((current + step + results.length) % results.length);
    } else if (e.key === "Home" || e.key === "End") {
      e.preventDefault();
      setActive(e.key === "Home" ? 0 : results.length - 1);
    } else if (e.key === "Enter" && current >= 0) {
      e.preventDefault();
      run(results[current]);
    }
  }

  return (
    <>
      <dialog
        ref={dialogRef}
        aria-labelledby={`${ids}-title`}
        onClose={() => {
          returnFocus.current?.focus();
          returnFocus.current = null;
        }}
        onClick={(e) => {
          // A click on the backdrop lands on the dialog itself.
          if (e.target === e.currentTarget) close();
        }}
        className="mx-auto mt-[14vh] w-[min(34rem,calc(100vw-2rem))] overflow-hidden rounded-[6px] border-[1.5px] border-ink bg-card p-0 text-ink shadow-lift backdrop:bg-black/55"
      >
        <h2 id={`${ids}-title`} className="sr-only">
          Command menu
        </h2>
        <div className="flex items-center gap-3 border-b-[1.5px] border-ink px-4">
          <span aria-hidden="true" className="font-mono text-sm text-ink-3">
            &gt;
          </span>
          <input
            autoFocus
            role="combobox"
            aria-expanded="true"
            aria-controls={`${ids}-list`}
            aria-activedescendant={current >= 0 ? `${ids}-${results[current].id}` : undefined}
            aria-autocomplete="list"
            aria-label="Type a command"
            placeholder="Type a command or search…"
            value={query}
            onChange={(e) => {
              setQuery(e.target.value);
              setActive(0);
            }}
            onKeyDown={onInputKey}
            className="h-12 min-w-0 flex-1 bg-transparent text-base outline-none placeholder:text-ink-3"
          />
        </div>

        <ul
          ref={listRef}
          id={`${ids}-list`}
          role="listbox"
          aria-label="Commands"
          className="max-h-[min(22rem,50vh)] overflow-y-auto p-1.5"
        >
          {results.map((command, i) => (
            <li
              key={command.id}
              id={`${ids}-${command.id}`}
              role="option"
              aria-selected={i === current}
              onPointerMove={() => i !== current && setActive(i)}
              onClick={() => run(command)}
              className={
                "flex cursor-pointer items-center justify-between gap-4 rounded-[4px] px-3 py-2 text-sm " +
                (i === current ? "swatch bg-hazard" : "")
              }
            >
              <span>{command.label}</span>
              <span className="font-mono text-[10px] uppercase tracking-[0.1em] text-ink-3">
                {command.group}
              </span>
            </li>
          ))}
        </ul>
        {!results.length ? (
          <p className="px-4 pb-4 pt-1 text-sm text-ink-3">No matching command.</p>
        ) : null}

        <p className="flex gap-4 border-t border-ink/20 px-4 py-2 font-mono text-[10px] uppercase tracking-[0.1em] text-ink-3">
          <span>↑↓ move</span>
          <span>↵ run</span>
          <span>esc close</span>
        </p>
      </dialog>

      <p
        role="status"
        className={
          "pointer-events-none fixed bottom-5 left-1/2 z-[60] -translate-x-1/2 rounded-[4px] bg-ink px-3 py-1.5 font-mono text-[11px] uppercase tracking-[0.1em] text-paper transition-opacity duration-200 " +
          (toast ? "opacity-100" : "opacity-0")
        }
      >
        {toast}
      </p>
    </>
  );
}
