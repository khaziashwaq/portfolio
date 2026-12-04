"use client";

import { useState, useCallback, useEffect, useRef } from "react";

export const SECTIONS = [
  "philosophy",
  "ascent",
  "challenges",
  "contact",
  "personal",
] as const;

export type SectionId = (typeof SECTIONS)[number];

export const SECTION_LABELS: Record<SectionId, string> = {
  philosophy: "Philosophy",
  ascent: "Ascent",
  challenges: "Challenges",
  contact: "Contact",
  personal: "Personal",
};

/** Slide index for the current URL hash: 0 when empty, -1 when unknown. */
function indexFromHash(): number {
  if (typeof window === "undefined") return -1;
  const id = window.location.hash.replace("#", "");
  if (!id) return 0;
  return SECTIONS.indexOf(id as SectionId);
}

function isEditable(target: EventTarget | null) {
  if (!(target instanceof HTMLElement)) return false;
  return (
    target.isContentEditable ||
    ["INPUT", "TEXTAREA", "SELECT"].includes(target.tagName)
  );
}

export function useCarousel() {
  const [{ activeIndex, direction }, setState] = useState({
    activeIndex: 0,
    direction: 1,
  });
  const lockRef = useRef(false);

  const setActiveIndex = useCallback((index: number) => {
    setState((s) =>
      s.activeIndex === index
        ? s
        : { activeIndex: index, direction: index > s.activeIndex ? 1 : -1 }
    );
  }, []);

  const goTo = useCallback((index: number) => {
    if (lockRef.current) return;
    if (index < 0 || index >= SECTIONS.length) return;
    lockRef.current = true;
    setActiveIndex(index);
    setTimeout(() => {
      lockRef.current = false;
    }, 550);
  }, [setActiveIndex]);

  const goToSection = useCallback(
    (id: SectionId) => {
      const index = SECTIONS.indexOf(id);
      if (index !== -1) goTo(index);
    },
    [goTo]
  );

  const next = useCallback(() => {
    goTo(activeIndex + 1);
  }, [activeIndex, goTo]);

  const prev = useCallback(() => {
    goTo(activeIndex - 1);
  }, [activeIndex, goTo]);

  // Deep linking: open the slide named in the URL hash, and follow hash changes
  useEffect(() => {
    const syncFromHash = () => {
      const index = indexFromHash();
      if (index !== -1) setActiveIndex(index);
    };
    syncFromHash();
    window.addEventListener("hashchange", syncFromHash);
    return () => window.removeEventListener("hashchange", syncFromHash);
  }, [setActiveIndex]);

  // Keep the URL in sync so every slide is shareable
  useEffect(() => {
    const id = SECTIONS[activeIndex];
    const url =
      activeIndex === 0
        ? window.location.pathname + window.location.search
        : `#${id}`;
    if (window.location.hash.replace("#", "") !== (activeIndex === 0 ? "" : id)) {
      window.history.replaceState(null, "", url);
    }
  }, [activeIndex]);

  // Keyboard navigation
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.altKey || e.ctrlKey || e.metaKey || isEditable(e.target)) return;
      if (e.key === "ArrowRight") {
        e.preventDefault();
        next();
      } else if (e.key === "ArrowLeft") {
        e.preventDefault();
        prev();
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [next, prev]);

  return {
    activeIndex,
    direction,
    total: SECTIONS.length,
    goTo,
    goToSection,
    next,
    prev,
  };
}
