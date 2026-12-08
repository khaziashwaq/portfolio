# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users

Two audiences, served equally by one page:

- **Recruiters and hiring managers** skimming for role, current employer, impact numbers and stack in under a minute.
- **Engineers and peers** who want to look at the projects, the code behind them and how the owner thinks.

## Product Purpose

The personal portfolio of Ashwaq Khazi, a software engineer at Inspera (previously HSBC, BitGlaze) based in Pune, India. It exists so a visitor can understand who he is, what he has shipped and how to reach him, then act. Success is a visitor leaving with one of three outcomes: the résumé downloaded, an email started, or the GitHub profile opened.

## Positioning

The site introduces him as a **Forward Deployed Engineer**: someone who works close to the customer's problem and ships end to end (owner's brief, 2026-12-08). His CV job title, Software Engineer at Inspera via SA Technologies, stays factual wherever it appears.

A full-stack engineer whose work spans banking-grade Spring Boot APIs (HSBC, Circle of Excellence award), high-concurrency exam infrastructure and accessibility leadership (Inspera, WCAG 2.2 AA / EAA), an open-source React component library (Glaze UI) and published IR research (FIRE 2025, CEUR-WS Vol. 4173). Accessibility is a professional speciality, not a checkbox.

## Operating Context

Read on desktop between other tabs (recruiter pipelines, LinkedIn, GitHub) and on phones from a shared link. Visitors arrive cold and decide quickly whether to read further.

## Capabilities and Constraints

- Next.js 16 (App Router) + React 19 + Tailwind CSS 4, TypeScript strict. Deployed as a single page.
- Sections in scope: Experience, Projects, Skills/stack, Off duty, Contact. Off duty is the personal section the owner asked for (2026-12-08): hobbies (from `site.ts`) and the Goodreads shelf (the snapshot in `src/data/books.json`) only; learning and writing stay off the page.
- Primary actions: download résumé (`Ashwaq_Khazi.pdf`), email, GitHub.
- All facts live in `src/content/site.ts`; nothing on the site is invented. Projects without public links say so rather than guessing.

## Brand Commitments

- The owner asked for the redesign to be **simple**, and explicitly dropped the previous "Ascent Almanac" mountaineering / altitude / summit theme. No mountain, ascent, altitude or almanac framing.

## Evidence on Hand

- `src/content/site.ts`: roles, periods, metrics, project write-ups, stack, education, links.
- `Ashwaq_Khazi.pdf`: the résumé.
- `public/me.png`, `public/me.svg`: portrait assets.
- No testimonials, client logos or traffic figures exist; do not fabricate any.

## Product Principles

1. Facts first: every number and claim traces back to the CV.
2. Fast to scan, worth reading: a recruiter gets the answer in one screen; an engineer finds depth below it.
3. Three exits, always within reach: résumé, email, GitHub.
4. Practise what he leads: the page itself must meet WCAG 2.2 AA.

## Accessibility & Inclusion

WCAG 2.2 AA is the required standard (the owner leads accessibility work professionally). Respect `prefers-reduced-motion`; full keyboard operation; visible focus.
