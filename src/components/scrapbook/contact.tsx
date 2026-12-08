import { Download, Minus, Send, Square, X } from "lucide-react";
import { person } from "@/content/site";
import { buildBranch, buildCommit, buildDate, publicFileSize } from "@/lib/build-info";
import { CopyEmail } from "./copy-email";
import { EmailComposer } from "./email-composer";
import { OutLink, Shell } from "./primitives";
import { StatusBar } from "./status-bar";

/** A Postman-style request method tag. Decorative: the link text says what happens. */
function Method({ verb, className }: { verb: "GET"; className: string }) {
  return (
    <span
      aria-hidden="true"
      className={`swatch rounded-[3px] px-1.5 py-0.5 font-mono text-[10px] font-semibold leading-none tracking-[0.06em] ${className}`}
    >
      {verb}
    </span>
  );
}

const ELSEWHERE = [
  { label: "GitHub", href: person.links.github },
  { label: "LinkedIn", href: person.links.linkedin },
  { label: "Medium", href: person.links.medium },
  { label: "Substack", href: person.links.substack },
];

/** "github.com/khaziashwaq" from a profile URL: the address, without the noise. */
const shortUrl = (href: string) => {
  const u = new URL(href);
  return (u.host.replace(/^www\./, "") + u.pathname).replace(/\/$/, "");
};

/** A desktop window's title bar. Decorative: the controls are drawn, not buttons. */
function TitleBar() {
  return (
    <div
      aria-hidden="true"
      data-title-bar
      className="flex h-10 items-center gap-2.5 border-b-[1.5px] border-ink bg-paper pl-3 font-mono text-[11px] text-ink-2"
    >
      <span className="swatch grid size-5 shrink-0 place-items-center rounded-[4px] bg-signal">
        <Send className="size-3" />
      </span>
      <span className="truncate">New message — {person.name}</span>
      <span className="ml-auto flex h-full shrink-0 text-ink-3">
        {[Minus, Square, X].map((Icon, i) => (
          <span key={i} className="grid h-full w-10 place-items-center sm:w-12">
            <Icon className={i === 1 ? "size-3" : "size-3.5"} />
          </span>
        ))}
      </span>
    </div>
  );
}

export function Contact() {
  const resumeSize = publicFileSize("Ashwaq_Khazi.pdf");
  return (
    <section id="contact" aria-labelledby="contact-title" className="pt-24 sm:pt-32">
      <Shell>
        {/* A desktop app window: title bar, the compose pane, and a side panel of profiles. */}
        <div
          data-window
          className="mx-auto max-w-5xl overflow-hidden rounded-[8px] border-[1.5px] border-ink bg-card shadow-lift"
        >
          <TitleBar />
          {/* grid-cols-1 is minmax(0,1fr): the long request URL truncates instead of widening the pane. */}
          <div className="grid grid-cols-1 lg:grid-cols-[minmax(0,1fr)_16rem]">
            <div className="px-5 pb-10 pt-8 sm:px-10 sm:pb-12 sm:pt-10">
              <h2
                id="contact-title"
                className="font-display text-[clamp(3.5rem,11vw,6rem)] font-extrabold uppercase leading-[0.85]"
              >
                Write to me
              </h2>
              <p className="mt-4 max-w-[34ch] font-type text-lg leading-snug text-ink-2">
                hiring, building something, or just want to say hi? my inbox is open.
              </p>

              <EmailComposer to={person.email} />
              <p className="mt-3 text-sm text-ink-3">
                Not on Gmail?{" "}
                <a
                  href={`mailto:${person.email}`}
                  className="font-medium text-ink-2 underline decoration-ink/30 hover:decoration-ink"
                >
                  Use your mail app
                </a>{" "}
                or copy the address.
              </p>

              <div className="mt-6 flex flex-wrap items-center gap-3">
                <CopyEmail email={person.email} />
                <a
                  href="/Ashwaq_Khazi.pdf"
                  download
                  // Contains the visible "Résumé" and size, so voice control still matches it.
                  aria-label={resumeSize ? `Résumé (PDF, ${resumeSize})` : "Résumé (PDF)"}
                  className="inline-flex min-h-12 items-center gap-2 rounded-[4px] border-[1.5px] border-ink bg-card px-5 font-medium no-underline swatch-hover transition-colors hover:bg-hazard"
                >
                  <Method verb="GET" className="bg-olive" />
                  <Download className="size-4" aria-hidden="true" />
                  Résumé
                  {resumeSize ? (
                    <span className="font-mono text-xs text-ink-3" data-size>
                      {resumeSize}
                    </span>
                  ) : null}
                </a>
              </div>
            </div>

            <nav
              aria-label="Elsewhere"
              className="border-t-[1.5px] border-ink bg-paper px-5 py-6 sm:px-10 lg:border-l-[1.5px] lg:border-t-0 lg:px-5 lg:py-10"
            >
              <p className="font-mono text-[10px] font-semibold uppercase tracking-[0.14em] text-ink-3">
                Elsewhere
              </p>
              <ul className="mt-3 grid gap-1 sm:grid-cols-2 lg:grid-cols-1">
                {ELSEWHERE.map((l) => (
                  <li key={l.label}>
                    <OutLink
                      href={l.href}
                      className="w-full flex-wrap justify-between gap-x-2 rounded-[4px] px-2 py-2 no-underline transition-colors hover:bg-card"
                    >
                      <span className="font-medium">{l.label}</span>
                      <span className="order-last w-full truncate font-mono text-[11px] text-ink-3">
                        {shortUrl(l.href)}
                      </span>
                    </OutLink>
                  </li>
                ))}
              </ul>
            </nav>
          </div>
        </div>
      </Shell>

      <footer className="mt-24 border-t-[1.5px] border-ink">
        <Shell className="flex flex-col gap-3 py-6 text-sm text-ink-2 sm:flex-row sm:items-center sm:justify-between">
          <p>
            © {new Date().getFullYear()} {person.name} · {person.location}
          </p>
        </Shell>
        {/* VS Code's status bar */}
        <div data-status-bar className="border-t border-ink/20 bg-card">
          <Shell className="py-2">
            <StatusBar
              branch={buildBranch()}
              commit={buildCommit()}
              builtOn={buildDate()}
              typeChecked={process.env.NODE_ENV === "production"}
            />
          </Shell>
        </div>
      </footer>
    </section>
  );
}
