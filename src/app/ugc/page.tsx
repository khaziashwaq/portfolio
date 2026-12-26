import type { Metadata } from "next";
import Link from "next/link";
import { Captions, CodeXml, FlaskConical, Mail, Play, Rocket } from "lucide-react";
import { CopyEmail } from "@/components/scrapbook/copy-email";
import { OutLink, Screws, SectionTitle, Shell, noteBg } from "@/components/scrapbook/primitives";
import { ThemeToggle } from "@/components/scrapbook/theme-toggle";
import { DemoCard } from "@/components/ugc/demo-card";
import { VideoFrame } from "@/components/ugc/video-frame";
import { person } from "@/content/site";
import { ugc } from "@/content/ugc";
import { publicFileUrl } from "@/lib/build-info";
import { gmailCompose } from "@/lib/gmail";
import { cn } from "@/lib/utils";

const { title, description } = ugc.meta;

export const metadata: Metadata = {
  title,
  description,
  openGraph: { title, description, type: "website" },
  twitter: { card: "summary", title, description },
};

function Header() {
  return (
    <header className="sticky top-0 z-50 border-b-[1.5px] border-ink bg-paper">
      <Shell className="flex h-14 items-center justify-between gap-4">
        <a href="#top" className="inline-flex min-h-8 items-center gap-2 no-underline">
          <span className="font-display text-2xl font-extrabold uppercase leading-none tracking-wide">
            Ashwaq
          </span>
          <span className="rounded-[3px] border-[1.5px] border-ink px-1.5 py-0.5 font-mono text-[10px] font-semibold uppercase leading-none tracking-[0.1em]">
            {ugc.header.tag}
          </span>
          <span className="sr-only"> — back to top</span>
        </a>
        <nav aria-label="Sections" className="ml-auto hidden md:block">
          <ul className="flex gap-6">
            {ugc.header.links.map((l) => (
              <li key={l.href}>
                <a
                  href={l.href}
                  className="inline-flex min-h-8 items-center text-sm font-medium no-underline hover:underline"
                >
                  {l.label}
                </a>
              </li>
            ))}
          </ul>
        </nav>
        <div className="flex shrink-0 items-center gap-2 md:ml-2">
          <ThemeToggle />
          <a
            href="#contact"
            className="inline-flex min-h-8 items-center rounded-[4px] border-[1.5px] border-ink bg-ink px-3 font-mono text-[11px] font-medium uppercase tracking-[0.08em] text-paper no-underline transition-colors hover:bg-ink-2"
          >
            {ugc.header.cta}
          </a>
        </div>
      </Shell>
    </header>
  );
}

/** Opens a new Gmail message, already addressed. */
function EmailButton({ label, quiet = false }: { label: string; quiet?: boolean }) {
  return (
    <OutLink
      href={gmailCompose(person.email)}
      className={cn(
        "min-h-12 gap-2 rounded-[4px] border-[1.5px] border-ink px-5 font-medium no-underline transition-colors",
        quiet
          ? "swatch-hover bg-card hover:bg-hazard"
          : "bg-ink text-paper shadow-paper hover:bg-ink-2",
      )}
    >
      <Mail className="size-4" aria-hidden="true" />
      {label}
      <span className="sr-only"> in Gmail</span>
    </OutLink>
  );
}

function Hero() {
  const { title: lines, intro, email, demos, video, cover, videoName } = ugc.hero;
  const src = publicFileUrl(`ugc/${video}.mp4`);
  return (
    <section id="top" aria-labelledby="hero-title">
      <Shell className="grid items-center gap-x-10 gap-y-12 py-12 sm:py-16 lg:grid-cols-[minmax(0,1fr)_20rem]">
        <div>
          <h1
            id="hero-title"
            className="font-display text-[clamp(2.75rem,14vw,7.5rem)] font-extrabold uppercase leading-[0.85] lg:text-[clamp(6rem,10.5vw,7.5rem)]"
          >
            {lines.map((line, i) => (
              <span
                key={line}
                className={cn(
                  "swatch block w-fit whitespace-nowrap rounded-[8px] bg-hazard px-[0.12em] pb-[0.1em] pt-[0.06em]",
                  i > 0 && "-mt-px",
                )}
              >
                {line}{" "}
              </span>
            ))}
          </h1>
          <p className="mt-8 max-w-[36rem] text-[clamp(1.25rem,2.2vw,1.5rem)] font-medium leading-[1.3] tracking-[-0.015em]">
            {intro}
          </p>
          <div className="mt-8 flex flex-wrap items-center gap-3">
            <a
              href="#demos"
              className="inline-flex min-h-12 items-center gap-2 rounded-[4px] border-[1.5px] border-ink bg-ink px-5 font-medium text-paper no-underline shadow-paper transition-colors hover:bg-ink-2"
            >
              <Play className="size-4 fill-current" aria-hidden="true" />
              {demos}
            </a>
            <EmailButton label={email} quiet />
          </div>
          <ul className="mt-6 flex flex-wrap gap-x-5 gap-y-1 text-sm text-ink-2">
            <li>
              <OutLink href={person.links.linkedin} className="min-h-8 font-medium hover:text-ink">
                LinkedIn
              </OutLink>
            </li>
            <li>
              <OutLink href={person.links.github} className="min-h-8 font-medium hover:text-ink">
                GitHub
              </OutLink>
            </li>
          </ul>
        </div>
        {src ? (
          <VideoFrame
            src={src}
            poster={publicFileUrl(`ugc/${cover}.jpg`)}
            name={videoName}
            sizes="(min-width: 640px) 320px, 90vw"
            priority
            className="shadow-lift sm:max-w-80"
          />
        ) : null}
      </Shell>
    </section>
  );
}

/** What a client gets, as a band of big figures. Dark in both themes. */
function Offer() {
  const { title: heading, items } = ugc.offer;
  return (
    <section id="offer" aria-labelledby="offer-title" className="term border-y-[1.5px] border-ink">
      <Shell className="py-12 sm:py-14">
        <h2 id="offer-title" className="font-type text-lg text-ink-2">
          {heading}
        </h2>
        <ul className="mt-6 grid grid-cols-2 gap-x-6 gap-y-8 lg:grid-cols-4">
          {items.map((item) => (
            <li key={item.figure}>
              <p className="whitespace-nowrap font-display text-[clamp(3rem,13vw,5.25rem)] font-extrabold uppercase leading-[0.85] text-hazard lg:text-[clamp(4rem,6.5vw,5.25rem)]">
                {item.figure}
              </p>
              <p className="mt-2 max-w-[15rem] text-ink-2">{item.text}</p>
            </li>
          ))}
        </ul>
      </Shell>
    </section>
  );
}

function Demos() {
  const { title: heading, aside, note, pending, items } = ugc.demos;
  return (
    <section id="demos" aria-labelledby="demos-title" className="bg-card py-20 sm:py-24">
      <Shell>
        <div className="flex flex-wrap items-end justify-between gap-x-10 gap-y-5">
          <SectionTitle id="demos-title" aside={aside}>
            {heading}
          </SectionTitle>
          <p className="max-w-[26rem] text-ink-2">{note}</p>
        </div>
        {/* A row to swipe on phones and tablets, four across from lg. */}
        <ul className="-mx-5 mt-10 flex snap-x scroll-px-5 gap-4 overflow-x-auto px-5 pb-6 sm:-mx-8 sm:scroll-px-8 sm:gap-5 sm:px-8 lg:mx-0 lg:grid lg:grid-cols-4 lg:gap-y-10 lg:overflow-visible lg:px-0 lg:pb-0">
          {items.map((demo) => (
            <DemoCard key={demo.id} demo={demo} pending={pending} />
          ))}
        </ul>
      </Shell>
    </section>
  );
}

const ICONS = { code: CodeXml, test: FlaskConical, ship: Rocket, captions: Captions };

function Why() {
  const { title: heading, items, proof } = ugc.why;
  return (
    <section
      id="why"
      aria-labelledby="why-title"
      className="border-t-[1.5px] border-ink py-20 sm:py-24"
    >
      <Shell>
        <SectionTitle id="why-title">{heading}</SectionTitle>
        <ul className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {items.map((item) => {
            const Icon = ICONS[item.icon];
            return (
              <li
                key={item.title}
                className={cn(
                  noteBg[item.tone],
                  "relative flex flex-col justify-between gap-10 rounded-[10px] px-6 pb-8 pt-9 shadow-paper lg:min-h-[22rem]",
                )}
              >
                <Screws size={11} inset={7} />
                <Icon className="size-14" strokeWidth={1.5} aria-hidden="true" />
                <div>
                  <h3 className="font-display text-[2.1rem] font-bold uppercase leading-[0.9]">
                    {item.title}
                  </h3>
                  <p className="mt-3 text-ink-2">{item.text}</p>
                </div>
              </li>
            );
          })}
        </ul>
        <p className="mt-8 text-ink-2">
          {proof.question}{" "}
          <Link href="/" className="font-medium text-ink underline">
            {proof.link}
          </Link>
          .
        </p>
      </Shell>
    </section>
  );
}

function Contact() {
  const { title: heading, text, email, include } = ugc.contact;
  return (
    // A yellow band in both themes, so the light paper and a dark focus ring are set here.
    <section
      id="contact"
      aria-labelledby="contact-title"
      className="swatch border-t-[1.5px] border-ink bg-hazard py-20 [--card:#ffffff] [--paper:#eeece6] [--signal-ink:#151515] sm:py-24"
    >
      <Shell className="grid gap-12 lg:grid-cols-[minmax(0,1fr)_20rem] lg:items-end">
        <div>
          <h2
            id="contact-title"
            className="font-display text-[clamp(4rem,15vw,9rem)] font-extrabold uppercase leading-[0.82]"
          >
            {heading}
          </h2>
          <p className="mt-6 max-w-[34rem] text-lg">{text}</p>
          <p className="mt-6">
            <a
              href={`mailto:${person.email}`}
              className="text-[clamp(1.15rem,3vw,1.9rem)] font-semibold tracking-[-0.02em] underline"
            >
              {person.email}
            </a>
          </p>
          <div className="mt-7 flex flex-wrap items-center gap-3">
            <EmailButton label={email} />
            <CopyEmail email={person.email} />
          </div>
        </div>
        <div>
          <h3 className="text-lg font-semibold">{include.title}</h3>
          <ul className="mt-3 list-disc space-y-1.5 pl-5">
            {include.items.map((item) => (
              <li key={item}>{item}</li>
            ))}
          </ul>
        </div>
      </Shell>
    </section>
  );
}

export default function UgcPage() {
  return (
    <>
      <Header />
      <main id="main">
        <Hero />
        <Offer />
        <Demos />
        <Why />
        <Contact />
      </main>
      <footer className="border-t-[1.5px] border-ink">
        <Shell className="py-6 text-sm text-ink-2">
          © {new Date().getFullYear()} {person.name} · {person.location}
        </Shell>
      </footer>
    </>
  );
}
