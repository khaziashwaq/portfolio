"use client";

import { motion } from "framer-motion";
import {
  ArrowUpRight,
  Database,
  FileText,
  FlaskConical,
  ShieldCheck,
  Sparkles,
  type LucideIcon,
} from "lucide-react";
import { Slide, SlideHeader } from "@/components/carousel";

const ease = [0.25, 0.1, 0.25, 1] as const;

/* ------------------------------------------------------------------ */
/* Flagship: Dogear                                                    */
/* ------------------------------------------------------------------ */

const dogear = {
  url: "https://dogear-sigma.vercel.app",
  urlLabel: "dogear-sigma.vercel.app",
  summary:
    "A full-stack social reading app with 30+ pages. Readers track books on shelves, keep a reading diary, and write reviews, quotes and lists. They follow each other, with feeds, comments, likes, reposts and notifications.",
  stats: [
    { value: "30+", label: "Pages" },
    { value: "130+", label: "Automated tests" },
    { value: "35", label: "Bugs found & fixed in E2E QA" },
    { value: "0", label: "Paid APIs behind recommendations" },
  ],
  highlights: [
    {
      icon: Database,
      title: "Access rules in the database",
      text: "PostgreSQL schema with row-level security on every table. One visibility rule (public, followers or private, plus blocking) governs all content. Triggers handle notifications, counters and rate limiting.",
    },
    {
      icon: ShieldCheck,
      title: "Production hardening",
      text: "A strict per-request Content Security Policy, server-signed book data so users can't submit fake records, protection against redirects to outside sites, secure session cookies, and input checks on every server action.",
    },
    {
      icon: Sparkles,
      title: "Recommendation engine",
      text: "Personalised suggestions that score books against each reader's shelves by topic, author and theme overlap, built on free Open Library data with no paid APIs.",
    },
    {
      icon: FlaskConical,
      title: "Tested end to end",
      text: "130+ automated tests. Every migration runs on an in-memory Postgres to check access rules as signed-in and signed-out users. A Playwright QA audit found and fixed 35 bugs.",
    },
  ] satisfies { icon: LucideIcon; title: string; text: string }[],
  shipped: [
    "Google sign-in",
    "Goodreads import",
    "Shareable review & quote images",
    "Drag-and-drop bookshelves",
    "Accessible, mobile-first UI",
  ],
  stack: [
    "Next.js 16",
    "React 19",
    "TypeScript",
    "Supabase",
    "PostgreSQL",
    "Tailwind CSS",
    "Vercel",
  ],
};

function Chip({ children }: { children: React.ReactNode }) {
  return (
    <li className="rounded border border-border bg-surface px-2 py-0.5 font-mono text-label text-muted-foreground">
      {children}
    </li>
  );
}

function Label({ children }: { children: React.ReactNode }) {
  return (
    <span className="block font-mono text-label uppercase tracking-[0.18em] text-subtle">
      {children}
    </span>
  );
}

function DogearCard() {
  return (
    <motion.article
      aria-labelledby="dogear-title"
      className="relative"
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.45, delay: 0.1, ease }}
    >
      {/* Card body with its top-right corner folded like a dog-eared page */}
      <div className="rounded-lg border border-border-strong bg-card p-5 [clip-path:polygon(0_0,calc(100%-44px)_0,100%_44px,100%_100%,0_100%)] sm:p-8">
        <div className="flex flex-wrap items-center gap-x-3 gap-y-2 pr-10">
          <span className="rounded-full border border-accent-strong/40 bg-accent-strong/10 px-2.5 py-0.5 font-mono text-label uppercase tracking-wider text-accent-color">
            Flagship
          </span>
          <Label>Challenge 01 · Full-stack</Label>
        </div>

        <div className="mt-5 flex flex-col gap-5 lg:flex-row lg:items-end lg:justify-between">
          <div>
            <h3
              id="dogear-title"
              className="font-display text-4xl font-semibold tracking-[-0.035em] sm:text-5xl"
            >
              Dogear
            </h3>
            <p className="mt-1 font-display text-lg text-muted-foreground sm:text-xl">
              A social network for readers.
            </p>
          </div>
          <a
            href={dogear.url}
            target="_blank"
            rel="noopener noreferrer"
            className="group inline-flex h-11 shrink-0 items-center gap-2 self-start rounded-md bg-foreground px-5 text-sm font-semibold text-background transition-colors duration-200 hover:bg-white/85 lg:self-auto"
          >
            Visit live site
            <ArrowUpRight
              className="h-4 w-4 transition-transform duration-200 group-hover:-translate-y-0.5 group-hover:translate-x-0.5"
              aria-hidden="true"
            />
            <span className="sr-only">(opens {dogear.urlLabel} in a new tab)</span>
          </a>
        </div>

        <p className="mt-5 max-w-3xl text-[0.95rem] leading-relaxed text-foreground/85 sm:text-base">
          {dogear.summary}
        </p>

        {/* Stats */}
        <dl className="mt-6 grid grid-cols-2 gap-px overflow-hidden rounded-md border border-border bg-border sm:grid-cols-4">
          {dogear.stats.map((s) => (
            <div
              key={s.label}
              className="flex flex-col-reverse justify-end bg-card p-4"
            >
              <dt className="mt-1 text-sm leading-snug text-muted-foreground">
                {s.label}
              </dt>
              <dd className="font-display text-3xl font-semibold tabular-nums tracking-tight text-foreground">
                {s.value}
              </dd>
            </div>
          ))}
        </dl>

        {/* Highlights */}
        <ul className="mt-6 grid gap-x-8 gap-y-6 md:grid-cols-2">
          {dogear.highlights.map(({ icon: Icon, title, text }, i) => (
            <motion.li
              key={title}
              className="flex gap-4"
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.35, delay: 0.25 + i * 0.06, ease }}
            >
              <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-md border border-border bg-surface text-accent-color">
                <Icon className="h-4 w-4" aria-hidden="true" />
              </span>
              <div>
                <h4 className="text-base font-semibold tracking-tight">{title}</h4>
                <p className="mt-1 text-sm leading-relaxed text-muted-foreground">
                  {text}
                </p>
              </div>
            </motion.li>
          ))}
        </ul>

        {/* Shipped + stack */}
        <div className="mt-7 grid gap-5 border-t border-border pt-5 md:grid-cols-2">
          <div>
            <Label>Also shipped</Label>
            <ul className="mt-2.5 flex flex-wrap gap-1.5">
              {dogear.shipped.map((s) => (
                <Chip key={s}>{s}</Chip>
              ))}
            </ul>
          </div>
          <div>
            <Label>Stack</Label>
            <ul className="mt-2.5 flex flex-wrap gap-1.5">
              {dogear.stack.map((s) => (
                <Chip key={s}>{s}</Chip>
              ))}
            </ul>
          </div>
        </div>
      </div>

      {/* The folded corner */}
      <span
        className="pointer-events-none absolute right-0 top-0 h-[44px] w-[44px] rounded-bl-md bg-[linear-gradient(to_bottom_left,transparent_50%,#2a2a31_50%)] shadow-[-4px_4px_10px_rgba(0,0,0,0.45)]"
        aria-hidden="true"
      />
    </motion.article>
  );
}

/* ------------------------------------------------------------------ */
/* Other projects                                                      */
/* ------------------------------------------------------------------ */

interface Challenge {
  number: string;
  title: string;
  objective: string;
  approach: string;
  outcome: string;
  stack: string[];
  decisions: string[];
  link?: string;
  linkLabel?: string;
}

const challenges: Challenge[] = [
  {
    number: "02",
    title: "Glaze UI",
    objective:
      "Accessible, type-safe React component library with zero friction.",
    approach:
      "Composable primitives on Radix UI with TypeScript generics and zero-config Tailwind.",
    outcome: "Open-source library used for rapid accessible UI development.",
    stack: ["TypeScript", "React", "Tailwind CSS", "Radix UI"],
    decisions: [
      "Built on Radix UI for correct accessibility out of the box.",
      "TypeScript generics for a safer, scalable component API.",
    ],
    link: "https://github.com/Rugz007/glaze-ui",
  },
  {
    number: "03",
    title: "CalmCove",
    objective: "AI-powered mental health journaling with community sharing.",
    approach:
      "Next.js 14 + Firebase full-stack app with Groq LLaMA 3.1 mood insights and Google OAuth.",
    outcome:
      "Deployed wellness platform with AI journaling and a community story feed.",
    stack: ["Next.js 14", "TypeScript", "Firebase", "Groq AI", "Tailwind CSS"],
    decisions: [
      "Groq LLaMA 3.1 via serverless routes for low-latency mood insights.",
      "Google OAuth + middleware-protected routes with ambient Framer Motion UI.",
    ],
    link: "https://calmcove.vercel.app/",
    linkLabel: "Visit live site",
  },
];

const papers = [
  {
    title: "Reciprocal Rank Fusion Based Hybrid Dense–Sparse IR",
    venue: "CEUR Workshop Proceedings · 2025",
    link: "https://ceur-ws.org/Vol-4173/T3-7.pdf",
  },
];

function ChallengeCard({ c, index }: { c: Challenge; index: number }) {
  return (
    <motion.article
      aria-labelledby={`challenge-${c.number}`}
      className="flex flex-col rounded-lg border border-border bg-card/60 p-5 transition-colors duration-200 hover:border-border-strong sm:p-6"
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, delay: 0.3 + index * 0.08, ease }}
    >
      <div className="flex items-start justify-between gap-4">
        <div>
          <Label>Challenge {c.number}</Label>
          <h3
            id={`challenge-${c.number}`}
            className="mt-2 text-2xl font-semibold tracking-tight"
          >
            {c.title}
          </h3>
        </div>
        {c.link && (
          <a
            href={c.link}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex h-9 shrink-0 items-center gap-1.5 rounded-md border border-border px-3 text-sm text-muted-foreground transition-colors duration-200 hover:border-border-strong hover:text-foreground"
          >
            {c.linkLabel ?? "Source"}
            <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
            <span className="sr-only">
              for {c.title}
              {c.linkLabel ? "" : " on GitHub"} (opens in a new tab)
            </span>
          </a>
        )}
      </div>

      <p className="mt-3 text-base leading-relaxed text-foreground/90">
        {c.objective}
      </p>

      <dl className="mt-4 grid gap-4 sm:grid-cols-2">
        <div>
          <dt>
            <Label>Approach</Label>
          </dt>
          <dd className="mt-1 text-sm leading-relaxed text-muted-foreground">
            {c.approach}
          </dd>
        </div>
        <div>
          <dt>
            <Label>Outcome</Label>
          </dt>
          <dd className="mt-1 text-sm leading-relaxed text-muted-foreground">
            {c.outcome}
          </dd>
        </div>
      </dl>

      <div className="mt-4">
        <Label>Key decisions</Label>
        <ul className="mt-1.5 space-y-1.5">
          {c.decisions.map((d) => (
            <li
              key={d}
              className="flex gap-3 text-sm leading-relaxed text-muted-foreground"
            >
              <span
                className="mt-[0.7em] h-px w-3 shrink-0 bg-subtle"
                aria-hidden="true"
              />
              {d}
            </li>
          ))}
        </ul>
      </div>

      <ul className="mt-auto flex flex-wrap gap-1.5 pt-5" aria-label="Tech stack">
        {c.stack.map((t) => (
          <Chip key={t}>{t}</Chip>
        ))}
      </ul>
    </motion.article>
  );
}

export function ChallengesSlide() {
  return (
    <Slide id="challenges">
      <div className="mx-auto w-full max-w-6xl px-6 pt-12 sm:px-12 sm:pt-16 lg:px-16">
        <SlideHeader
          index="03"
          eyebrow="Challenges"
          title="Problems Solved"
          lede="Every project is a completed challenge."
        />

        <div className="mt-8">
          <DogearCard />
        </div>

        <div className="mt-5 grid gap-5 lg:grid-cols-2">
          {challenges.map((c, i) => (
            <ChallengeCard key={c.number} c={c} index={i} />
          ))}
        </div>

        {/* Published research */}
        <motion.section
          aria-labelledby="research-title"
          className="mt-5 rounded-lg border border-border bg-card/60 p-5 sm:p-6"
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.45, duration: 0.4, ease }}
        >
          <h3 id="research-title">
            <Label>Published research</Label>
          </h3>
          <ul className="mt-3">
            {papers.map((paper) => (
              <li key={paper.title}>
                <a
                  href={paper.link}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="group flex items-center justify-between gap-4 rounded-md py-1"
                >
                  <span className="flex items-start gap-3">
                    <FileText
                      className="mt-0.5 h-4 w-4 shrink-0 text-accent-color"
                      aria-hidden="true"
                    />
                    <span>
                      <span className="block text-base font-medium leading-snug underline-offset-4 group-hover:underline">
                        {paper.title}
                      </span>
                      <span className="mt-1 block font-mono text-label text-subtle">
                        {paper.venue}
                      </span>
                    </span>
                  </span>
                  <ArrowUpRight
                    className="h-4 w-4 shrink-0 text-subtle transition-colors group-hover:text-foreground"
                    aria-hidden="true"
                  />
                  <span className="sr-only">(PDF, opens in a new tab)</span>
                </a>
              </li>
            ))}
          </ul>
        </motion.section>
      </div>
    </Slide>
  );
}
