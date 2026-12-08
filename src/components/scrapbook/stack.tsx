import { stack, type ToolGroup } from "@/content/site";
import { Chip, SectionTitle, Shell, type NoteTone } from "./primitives";

const GROUPS: { group: ToolGroup; tone: NoteTone; note: string }[] = [
  { group: "Interface", tone: "hazard", note: "what people touch" },
  { group: "Services", tone: "manila", note: "what keeps it running" },
  { group: "Delivery", tone: "steel", note: "how it ships" },
];

export function Stack() {
  return (
    <section id="stack" aria-labelledby="stack-title" className="py-24 sm:py-32">
      <Shell>
        <SectionTitle id="stack-title" aside="what's in the bag">
          Toolkit
        </SectionTitle>

        <div className="mt-14 grid gap-12 md:grid-cols-3 md:gap-10">
          {GROUPS.map(({ group, tone, note }) => {
            const tools = stack.filter((t) => t.group === group);
            return (
              <div key={group}>
                <div className="flex items-baseline justify-between gap-3 border-b-[1.5px] border-ink pb-2">
                  <div className="flex items-baseline gap-2">
                    <h3 className="font-display text-4xl font-extrabold uppercase leading-none">
                      {group}
                    </h3>
                    {/* Linear-style group count */}
                    <span className="font-mono text-xs tabular-nums text-ink-3">
                      {tools.length}
                      <span className="sr-only"> tools</span>
                    </span>
                  </div>
                  <p className="font-type text-sm leading-none text-ink-2">{note}</p>
                </div>
                <ul className="mt-5 flex flex-wrap gap-2">
                  {tools.map((t) => (
                    <li key={t.name}>
                      <Chip tone={tone}>
                        {/* Linear-style label dot */}
                        <span aria-hidden="true" className="mr-1.5 size-1.5 shrink-0 rounded-full bg-ink/70" />
                        {t.name}
                        {t.at.length ? (
                          <span className="ml-1.5 text-xs font-normal text-ink-2">
                            <span className="sr-only">, used at </span>
                            {t.at.join(", ")}
                          </span>
                        ) : null}
                      </Chip>
                    </li>
                  ))}
                </ul>
              </div>
            );
          })}
        </div>
      </Shell>
    </section>
  );
}
