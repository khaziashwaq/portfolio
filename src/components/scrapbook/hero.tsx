import type { CSSProperties } from "react";
import { ArrowDown, Download, Mail } from "lucide-react";
import { person, roles } from "@/content/site";
import { gmailCompose } from "@/lib/gmail";
import { ClaudeStatus } from "./claude-status";
import { LocalTime } from "./local-time";
import { Portrait } from "./portrait";
import { OutLink, Screws, Shell } from "./primitives";

/** The role in progress: its start date drives the status line's timer. */
const current = roles.find((r) => r.current);

/** Stagger index for the settle-in animation. */
const at = (i: number) => ({ "--i": i }) as CSSProperties;

/** Name plate under the portrait: the page's h1, with where and when. */
function NamePlate() {
  return (
    <div
      className="relative z-10 mx-auto -mt-7 w-fit bg-ink px-5 pb-3 pt-3.5 text-paper shadow-paper"
      style={{ rotate: "-2deg" }}
    >
      <Screws size={11} inset={4} />
      <h1
        id="hero-title"
        className="font-display text-[clamp(2.4rem,7vw,3.25rem)] font-extrabold uppercase leading-[0.85]"
      >
        Ashwaq Khazi
      </h1>
      <p className="mt-2 font-mono text-[11px] font-medium uppercase tracking-[0.12em] text-paper/80">
        {person.city}, IN · <LocalTime /> IST
      </p>
    </div>
  );
}

export function Hero() {
  return (
    <section id="top" aria-labelledby="hero-title" className="relative overflow-x-clip">
      <Shell className="relative grid min-h-[calc(100svh-3.5rem)] gap-y-12 pb-28 lg:grid-cols-12 lg:gap-x-10">
        <div className="settle pt-10 lg:col-span-5 lg:self-center lg:pt-0" style={at(0)}>
          <Portrait className="mx-auto w-[min(19rem,74vw)] lg:w-[25rem]" />
          <NamePlate />
        </div>

        <div className="lg:col-span-7 lg:self-center lg:pt-10">
          <p
            className="settle font-display text-[clamp(3.5rem,8.5vw,6rem)] font-extrabold uppercase leading-[0.84]"
            style={at(1)}
          >
            Forward
            <br />
            deployed
            <br />
            <span className="relative inline-block">
              engineer
              <span
                aria-hidden="true"
                className="absolute -bottom-1 left-0 h-[0.12em] w-full -rotate-1 bg-signal"
              />
            </span>
          </p>

          <p
            className="settle mt-9 max-w-[30ch] text-pretty text-[clamp(1.4rem,2.7vw,2rem)] font-semibold leading-[1.15] tracking-[-0.025em]"
            style={at(2)}
          >
            I bring software, AI, and product thinking together to build things that work in
            the{" "}
            <mark className="swatch whitespace-nowrap bg-hazard px-1">real world</mark>.
          </p>
          <p className="settle mt-4 max-w-[52ch] text-lg leading-relaxed text-ink-2" style={at(3)}>
            Close to the problem, shipping end to end. {person.role} at {person.company}{" "}
            via {person.via}, previously HSBC. React and Next.js up front; Go, Java and
            Spring Boot behind.
          </p>

          <div className="settle mt-8 flex flex-wrap items-center gap-3" style={at(4)}>
            <a
              href="/Ashwaq_Khazi.pdf"
              download
              className="inline-flex min-h-12 items-center gap-2 rounded-[4px] border-[1.5px] border-ink bg-ink px-5 font-medium text-paper no-underline shadow-paper transition-colors hover:bg-ink-2"
            >
              <Download className="size-4" aria-hidden="true" />
              Download résumé<span className="sr-only"> (PDF)</span>
            </a>
            {/* Opens a new Gmail message, already addressed to me. */}
            <OutLink
              href={gmailCompose(person.email)}
              className="min-h-12 gap-2 rounded-[4px] border-[1.5px] border-ink bg-card px-5 font-medium no-underline swatch-hover transition-colors hover:bg-hazard"
            >
              <Mail className="size-4" aria-hidden="true" />
              Email me<span className="sr-only"> in Gmail</span>
            </OutLink>
            <OutLink
              href={person.links.github}
              className="min-h-12 rounded-[4px] border-[1.5px] border-ink bg-card px-5 font-medium no-underline swatch-hover transition-colors hover:bg-hazard"
            >
              GitHub
            </OutLink>
          </div>

          {current ? (
            <div className="settle mt-7" style={at(5)}>
              <ClaudeStatus
                verb={`Deploying at ${current.company}`}
                since={current.period}
                className="text-ink-2"
              />
            </div>
          ) : null}
        </div>

        <a
          href="#work"
          className="absolute bottom-6 left-1/2 inline-flex -translate-x-1/2 items-center gap-1.5 whitespace-nowrap font-type text-base text-ink-2 no-underline hover:text-ink"
        >
          field work is below
          <ArrowDown className="size-4" aria-hidden="true" />
        </a>
      </Shell>
    </section>
  );
}
