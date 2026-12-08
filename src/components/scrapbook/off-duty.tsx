import type { ReactNode } from "react";
import Image from "next/image";
import { SquareTerminal } from "lucide-react";
import { hobbies, person } from "@/content/site";
import books from "@/data/books.json";
import { shortUrl } from "@/lib/utils";
import { OutLink, SectionTitle, Shell } from "./primitives";

/** Goodreads leaves double spaces in some names. */
const tidy = (s: string) => s.replace(/\s+/g, " ").trim();

/**
 * A line typed at the prompt. Decorative: screen readers get what the
 * command prints, under its own heading, not the command itself.
 */
function Prompt({ children }: { children: ReactNode }) {
  return (
    <p aria-hidden="true" className="flex items-baseline gap-2">
      <span className="font-semibold text-run">~</span>
      <span className="text-ink-3">$</span>
      {children}
    </p>
  );
}

/**
 * Off duty: a terminal session, as in VS Code's panel. `finger` prints the
 * old Unix ~/.plan, which here holds the hobbies (the owner's words, from
 * site.ts); `ls` lists the books read, from the Goodreads snapshot in
 * src/data/books.json. Dark in both themes, as terminals are.
 */
export function OffDuty() {
  const toRead = books.toRead.length;

  return (
    <section id="off-duty" aria-labelledby="off-duty-title" className="py-24 sm:py-32">
      <Shell>
        <SectionTitle id="off-duty-title" aside="after the deploy">
          Off duty
        </SectionTitle>

        <div
          data-terminal
          className="mt-14 overflow-hidden rounded-[8px] border-[1.5px] border-ink shadow-lift"
        >
          <div className="term">
            {/* VS Code's panel strip, with the terminal tab open. Decorative. */}
            <div
              aria-hidden="true"
              className="flex h-9 border-b border-rule bg-card px-4 font-mono text-[11px] font-semibold uppercase tracking-[0.08em] sm:px-6"
            >
              <span className="flex items-center gap-2 border-b-2 border-hazard pt-0.5 text-ink">
                <SquareTerminal className="size-3.5" />
                Terminal
              </span>
            </div>

            <div className="space-y-8 px-4 py-6 font-mono text-[13px] leading-relaxed sm:px-6 sm:py-7 sm:text-sm">
              <div>
                <Prompt>finger ashwaq</Prompt>
                <div aria-hidden="true" className="mt-1 flex flex-wrap gap-x-12">
                  <p>
                    <span className="text-ink-3">Login:</span> ashwaq
                  </p>
                  <p>
                    <span className="text-ink-3">Name:</span> {person.name}
                  </p>
                </div>
                <p aria-hidden="true">
                  <span className="text-ink-3">Office:</span> {person.city}, IN
                </p>

                <h3 className="mt-4 font-normal text-ink-3">
                  <span aria-hidden="true">Plan:</span>
                  <span className="sr-only">Hobbies</span>
                </h3>
                <dl className="mt-2 space-y-3 sm:space-y-2 sm:pl-4">
                  {hobbies.map((h) => (
                    <div key={h.name} className="grid sm:grid-cols-[7.5rem_minmax(0,62ch)] sm:gap-x-4">
                      <dt className="font-semibold text-hazard">{h.name}</dt>
                      <dd>{h.text}</dd>
                    </div>
                  ))}
                </dl>
              </div>

              <div>
                <Prompt>ls ~/books/read</Prompt>
                <h3 className="sr-only">Books I&apos;ve read</h3>
                <ul className="mt-3 grid grid-cols-5 gap-2 sm:grid-cols-7 sm:gap-3 lg:grid-cols-10">
                  {books.read.map((b) => (
                    <li key={b.link}>
                      <Image
                        src={b.cover}
                        alt={`${tidy(b.title)} by ${tidy(b.author)}`}
                        width={200}
                        height={300}
                        sizes="(min-width: 1024px) 96px, (min-width: 640px) 80px, 20vw"
                        className="aspect-[2/3] h-auto w-full rounded-[2px] bg-card object-cover"
                      />
                    </li>
                  ))}
                </ul>
              </div>

              <div>
                <Prompt>ls ~/books/to-read | wc -l</Prompt>
                <p className="mt-1">
                  <span aria-hidden="true">{toRead}</span>
                  <span className="sr-only">{toRead} more books on my to-read shelf.</span>
                </p>
                <p className="mt-1 flex flex-wrap gap-x-2">
                  <span aria-hidden="true" className="text-ink-3">
                    Shelves:
                  </span>
                  <OutLink
                    href={person.links.goodreads}
                    className="break-all text-ink underline decoration-ink-3 hover:decoration-hazard"
                  >
                    <span className="sr-only">My Goodreads shelves, </span>
                    {shortUrl(person.links.goodreads)}
                  </OutLink>
                </p>
              </div>

              <Prompt>
                {/* The cursor, waiting at a fresh prompt. It stays still. */}
                <span className="inline-block h-[1.15em] w-[0.6em] translate-y-[0.2em] bg-ink" />
              </Prompt>
            </div>
          </div>
        </div>
      </Shell>
    </section>
  );
}
