"use client";

import { useState, useEffect, useRef, useCallback } from "react";
import { motion } from "framer-motion";
import {
  ArrowRight,
  ArrowUpRight,
  BookCheck,
  BookMarked,
  BookOpen,
  ChevronLeft,
  ChevronRight,
  Dumbbell,
  GraduationCap,
  HandFist,
  Library,
  Mountain,
  PenLine,
  Piano,
  Zap,
  type LucideIcon,
} from "lucide-react";
import Image from "next/image";
import { Slide, SlideHeader } from "@/components/carousel";
import { cn } from "@/lib/utils";

const ease = [0.25, 0.1, 0.25, 1] as const;

interface Book {
  title: string;
  author: string;
  rating: string;
  userRating: number;
  cover: string;
  link: string;
  dateAdded: string;
}

interface BooksData {
  currentlyReading: Book[];
  read: Book[];
  toRead: Book[];
}

function CardLabel({
  icon: Icon,
  children,
  id,
}: {
  icon: LucideIcon;
  children: React.ReactNode;
  id?: string;
}) {
  return (
    <h3 id={id} className="flex items-center gap-2 font-mono text-label uppercase tracking-[0.18em] text-subtle">
      <Icon className="h-4 w-4 text-accent-color" aria-hidden="true" />
      {children}
    </h3>
  );
}

function BookCard({ book, index }: { book: Book; index: number }) {
  return (
    <motion.li
      className="w-[104px] shrink-0"
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: 0.1 + index * 0.04, duration: 0.3, ease }}
    >
      <a
        href={book.link}
        target="_blank"
        rel="noopener noreferrer"
        className="group block rounded-md"
      >
        <div className="relative h-[148px] w-[104px] overflow-hidden rounded-md bg-surface shadow-md shadow-black/30 ring-1 ring-white/6 transition-transform duration-200 group-hover:-translate-y-1">
          {book.cover ? (
            <Image
              src={book.cover}
              alt=""
              fill
              className="object-cover"
              sizes="104px"
              unoptimized
            />
          ) : (
            <div className="flex h-full items-center justify-center p-2">
              <BookOpen className="h-5 w-5 text-subtle" aria-hidden="true" />
            </div>
          )}
        </div>
        <p className="mt-2 line-clamp-2 text-sm font-medium leading-snug group-hover:underline group-hover:underline-offset-2">
          {book.title}
        </p>
        <p className="mt-0.5 truncate text-label text-subtle">{book.author}</p>
        <span className="sr-only">(opens on Goodreads in a new tab)</span>
      </a>
    </motion.li>
  );
}

function Shelf({
  label,
  icon: Icon,
  books,
}: {
  label: string;
  icon: LucideIcon;
  books: Book[];
}) {
  const scrollRef = useRef<HTMLUListElement>(null);
  const [canScrollLeft, setCanScrollLeft] = useState(false);
  const [canScrollRight, setCanScrollRight] = useState(false);

  const checkScroll = useCallback(() => {
    const el = scrollRef.current;
    if (!el) return;
    setCanScrollLeft(el.scrollLeft > 2);
    setCanScrollRight(el.scrollLeft < el.scrollWidth - el.clientWidth - 2);
  }, []);

  useEffect(() => {
    const el = scrollRef.current;
    if (!el) return;
    const frame = requestAnimationFrame(checkScroll);
    const observer = new ResizeObserver(checkScroll);
    observer.observe(el);
    el.addEventListener("scroll", checkScroll, { passive: true });
    return () => {
      cancelAnimationFrame(frame);
      observer.disconnect();
      el.removeEventListener("scroll", checkScroll);
    };
  }, [books, checkScroll]);

  const scroll = (dir: "left" | "right") => {
    scrollRef.current?.scrollBy({
      left: dir === "left" ? -232 : 232,
      behavior: "smooth",
    });
  };

  const shelfButton =
    "flex h-8 w-8 items-center justify-center rounded-md border border-border text-muted-foreground transition-colors duration-200 hover:border-border-strong hover:text-foreground disabled:pointer-events-none disabled:opacity-30";

  return (
    <section aria-label={`${label} (${books.length})`}>
      <div className="mb-2.5 flex items-center justify-between gap-3">
        <p className="flex items-center gap-2 text-sm font-medium text-muted-foreground">
          <Icon className="h-4 w-4 text-subtle" aria-hidden="true" />
          {label}
          <span className="font-mono text-label text-subtle">{books.length}</span>
        </p>
        {(canScrollLeft || canScrollRight) && (
          <div className="flex gap-1.5">
            <button
              type="button"
              onClick={() => scroll("left")}
              disabled={!canScrollLeft}
              className={shelfButton}
              aria-label={`Scroll ${label} left`}
            >
              <ChevronLeft className="h-4 w-4" aria-hidden="true" />
            </button>
            <button
              type="button"
              onClick={() => scroll("right")}
              disabled={!canScrollRight}
              className={shelfButton}
              aria-label={`Scroll ${label} right`}
            >
              <ChevronRight className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>
        )}
      </div>
      <ul
        ref={scrollRef}
        data-no-swipe
        className="no-scrollbar -mx-1 flex snap-x gap-4 overflow-x-auto px-1 pb-1 pt-1"
      >
        {books.map((book, i) => (
          <BookCard key={`${book.title}-${i}`} book={book} index={i} />
        ))}
      </ul>
    </section>
  );
}

function ShelfSkeleton() {
  return (
    <div className="space-y-5" aria-hidden="true">
      {[0, 1].map((row) => (
        <div key={row}>
          <div className="mb-2.5 h-4 w-32 animate-pulse rounded bg-surface" />
          <div className="flex gap-4 overflow-hidden">
            {[0, 1, 2, 3, 4].map((i) => (
              <div key={i} className="w-[104px] shrink-0">
                <div className="h-[148px] animate-pulse rounded-md bg-surface" />
                <div className="mt-2 h-3.5 w-20 animate-pulse rounded bg-surface" />
              </div>
            ))}
          </div>
        </div>
      ))}
    </div>
  );
}

function ReadingLibrary() {
  const [books, setBooks] = useState<BooksData | null>(null);
  const [status, setStatus] = useState<"loading" | "ready" | "error">(
    "loading"
  );

  useEffect(() => {
    let cancelled = false;
    fetch("/api/books")
      .then((res) => {
        if (!res.ok) throw new Error(String(res.status));
        return res.json();
      })
      .then((data: BooksData) => {
        if (cancelled) return;
        setBooks(data);
        setStatus("ready");
      })
      .catch(() => {
        if (!cancelled) setStatus("error");
      });
    return () => {
      cancelled = true;
    };
  }, []);

  if (status === "loading") {
    return (
      <div role="status">
        <span className="sr-only">Loading bookshelves…</span>
        <ShelfSkeleton />
      </div>
    );
  }

  if (status === "error" || !books) {
    return (
      <p className="rounded-md border border-border bg-surface px-4 py-6 text-center text-sm text-muted-foreground">
        Couldn&apos;t load the bookshelves right now. They live on{" "}
        <a
          href="https://www.goodreads.com/user/show/162685763"
          target="_blank"
          rel="noopener noreferrer"
          className="text-foreground underline underline-offset-2"
        >
          Goodreads
        </a>{" "}
        too.
      </p>
    );
  }

  return (
    <div className="space-y-5">
      {books.currentlyReading.length > 0 && (
        <Shelf
          label="Currently reading"
          icon={BookOpen}
          books={books.currentlyReading}
        />
      )}
      {books.read.length > 0 && (
        <Shelf label="Read" icon={BookCheck} books={books.read} />
      )}
      {books.toRead.length > 0 && (
        <Shelf label="Up next" icon={BookMarked} books={books.toRead} />
      )}
    </div>
  );
}

const hobbies: { icon: LucideIcon; title: string; text: string }[] = [
  {
    icon: HandFist,
    title: "MMA",
    text: "I follow the UFC closely and have recently started doing bag work and shadow boxing.",
  },
  {
    icon: Mountain,
    title: "Bouldering",
    text: "I'm an intermediate climber and I enjoy cracking the beta.",
  },
  {
    icon: Piano,
    title: "Keyboard",
    text: "Self-taught keyboard player. Currently learning Für Elise by Beethoven. I find it relaxing and a nice break from screen time.",
  },
  {
    icon: Dumbbell,
    title: "Gym",
    text: "I lift 5 days a week following a Push, Pull, Legs, Arms, Chest & Back split.",
  },
];

const card =
  "rounded-lg border border-border bg-card/80 p-5 backdrop-blur-sm sm:p-6";

export function PersonalSlide() {
  return (
    <Slide id="personal" className="bg-[#0b0b0d]">
      {/* Notebook grid background */}
      <div
        className="pointer-events-none absolute inset-0"
        style={{
          backgroundImage: `
            linear-gradient(rgba(96,165,250,0.04) 1px, transparent 1px),
            linear-gradient(90deg, rgba(96,165,250,0.04) 1px, transparent 1px)
          `,
          backgroundSize: "28px 28px",
        }}
        aria-hidden="true"
      />
      {/* Left margin line */}
      <div
        className="pointer-events-none absolute bottom-0 left-[88px] top-0 hidden w-px bg-red-400/8 sm:block"
        aria-hidden="true"
      />

      <div className="relative mx-auto w-full max-w-6xl px-6 pt-12 sm:px-12 sm:pt-16 lg:px-16">
        <SlideHeader
          index="05"
          eyebrow="Personal"
          title="Off the Clock"
          lede="What I read, learn and do when I'm not shipping."
        />

        <div className="mt-8 grid gap-5 lg:grid-cols-12">
          {/* Library */}
          <motion.section
            aria-labelledby="library-title"
            className={cn(card, "min-w-0 lg:col-span-7 lg:row-span-2")}
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.15, duration: 0.4, ease }}
          >
            <div className="mb-5 flex items-center justify-between gap-3">
              <CardLabel id="library-title" icon={Library}>
                Library
              </CardLabel>
              <a
                href="https://www.goodreads.com/user/show/162685763"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex h-8 items-center gap-1 rounded-md px-2 text-sm text-muted-foreground transition-colors hover:bg-white/5 hover:text-foreground"
              >
                Goodreads
                <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                <span className="sr-only">(opens in a new tab)</span>
              </a>
            </div>

            <ReadingLibrary />

            {/* Dogear tie-in */}
            <a
              href="#challenges"
              className="group mt-6 flex items-center justify-between gap-4 rounded-md border border-accent-strong/30 bg-accent-strong/7 p-4 transition-colors duration-200 hover:border-accent-strong/60"
            >
              <span>
                <span className="block text-sm font-semibold">
                  Reading is why I built Dogear
                </span>
                <span className="mt-0.5 block text-sm text-muted-foreground">
                  A social network for readers: shelves, diaries, reviews and
                  quotes.
                </span>
              </span>
              <ArrowRight
                className="h-4 w-4 shrink-0 text-accent-color transition-transform duration-200 group-hover:translate-x-0.5"
                aria-hidden="true"
              />
            </a>

            {/* Writing */}
            <div className="mt-6 border-t border-border pt-5">
              <CardLabel icon={PenLine}>Writing</CardLabel>
              <a
                href="https://medium.com/@ashwaqkhazi1729/a-nietzschean-ascent-c676279fa2a5"
                target="_blank"
                rel="noopener noreferrer"
                className="group mt-3 flex items-center justify-between gap-4 rounded-md border border-border bg-surface/60 p-4 transition-colors duration-200 hover:border-border-strong"
              >
                <span>
                  <span className="block font-display text-lg font-semibold tracking-tight group-hover:underline group-hover:underline-offset-4">
                    A Nietzschean Ascent
                  </span>
                  <span className="mt-0.5 block font-mono text-label text-subtle">
                    Essay · Medium
                  </span>
                </span>
                <ArrowUpRight
                  className="h-4 w-4 shrink-0 text-subtle transition-colors group-hover:text-foreground"
                  aria-hidden="true"
                />
                <span className="sr-only">(opens in a new tab)</span>
              </a>
            </div>
          </motion.section>

          {/* Currently learning */}
          <motion.section
            aria-label="Currently learning"
            className={cn(card, "lg:col-span-5")}
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.25, duration: 0.4, ease }}
          >
            <CardLabel icon={GraduationCap}>Currently learning</CardLabel>
            <p className="mt-4 font-display text-xl font-semibold tracking-tight">
              System Design Architecture
            </p>
            <p className="mt-0.5 font-mono text-label text-subtle">ByteByteGo</p>
            <p className="mt-3 text-sm leading-relaxed text-muted-foreground">
              Distributed systems patterns, load balancing, database sharding,
              and microservices at scale.
            </p>
            <ul className="mt-4 flex flex-wrap gap-1.5">
              {[
                "Distributed Systems",
                "Load Balancing",
                "Sharding",
                "Microservices",
              ].map((tag) => (
                <li
                  key={tag}
                  className="rounded border border-border bg-surface px-2 py-0.5 font-mono text-label text-muted-foreground"
                >
                  {tag}
                </li>
              ))}
            </ul>
          </motion.section>

          {/* Hobbies */}
          <motion.section
            aria-label="Hobbies"
            className={cn(card, "lg:col-span-5")}
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.35, duration: 0.4, ease }}
          >
            <CardLabel icon={Zap}>Hobbies</CardLabel>
            <ul className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-1">
              {hobbies.map(({ icon: Icon, title, text }) => (
                <li key={title} className="flex gap-3">
                  <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-md border border-border bg-surface text-muted-foreground">
                    <Icon className="h-4 w-4" aria-hidden="true" />
                  </span>
                  <span>
                    <span className="block text-sm font-semibold">{title}</span>
                    <span className="mt-0.5 block text-sm leading-relaxed text-muted-foreground">
                      {text}
                    </span>
                  </span>
                </li>
              ))}
            </ul>
          </motion.section>
        </div>
      </div>
    </Slide>
  );
}
