import { ArrowRight, Award } from "lucide-react";
import { education, roles, type Role } from "@/content/site";
import { cn } from "@/lib/utils";
import { Chip, ContainerCard, Screws, SectionTitle, Shell, Sticker, type NoteTone } from "./primitives";

const METRIC_TONES: NoteTone[][] = [
  ["hazard", "flare", "steel"],
  ["olive", "manila", "concrete"],
  ["steel", "hazard", "flare"],
];
const SHEET_TILT = [-0.5, 0.6, -0.4];

/** Docker-style container names: "inspera-1", "hsbc-2", … */
const containerName = (company: string, n: number) =>
  `${company.toLowerCase().replace(/[^a-z0-9]+/g, "-")}-${n}`;

/** "Pune Institute of Computer Technology" → "pict". */
const initials = (name: string) =>
  name
    .split(/\s+/)
    .filter((w) => /^[A-Z]/.test(w))
    .map((w) => w[0])
    .join("")
    .toLowerCase();

/** "Percent" values are gauged; anything else ("15+", "npm") is left as a plain number. */
const PERCENT = /^\d+(\.\d+)?%$/;

/**
 * The career as a LangGraph state graph: __start__, then one node per role,
 * oldest first, the current one running. Each node jumps to its role.
 */
function CareerGraph() {
  const nodeName = (company: string) => company.toLowerCase().replace(/[^a-z0-9]+/g, "_");
  return (
    <ol
      aria-label="Career path, oldest first"
      className="mt-8 flex flex-wrap items-center gap-y-2 font-mono text-[11px] text-ink-3"
    >
      <li aria-hidden="true" className="rounded-full border border-dashed border-ink/35 px-2 py-0.5">
        __start__
      </li>
      {roles.map((role) => (
        <li key={role.id} className="flex items-center">
          <ArrowRight aria-hidden="true" className="mx-1.5 size-3 shrink-0" />
          <a
            href={`#role-${role.id}`}
            aria-current={role.current ? "step" : undefined}
            className={cn(
              "inline-flex min-h-6 items-center gap-1.5 rounded-[4px] border px-2 no-underline transition-colors hover:border-ink hover:text-ink",
              role.current ? "border-signal-ink text-ink" : "border-ink/35",
            )}
          >
            {role.current ? (
              <span
                aria-hidden="true"
                className="size-1.5 rounded-full bg-signal-ink motion-safe:animate-pulse"
              />
            ) : null}
            {nodeName(role.company)}
          </a>
        </li>
      ))}
    </ol>
  );
}

function RoleSheet({ role, index }: { role: Role; index: number }) {
  const id = `role-${role.id}`;
  const tones = METRIC_TONES[index % METRIC_TONES.length];

  return (
    <article
      aria-labelledby={id}
      className="relative bg-card p-6 shadow-paper sm:p-10"
      style={{ rotate: `${SHEET_TILT[index % SHEET_TILT.length]}deg` }}
    >
      <Screws />

      {/* Hangs off the corner only where the page has margin to spare (xl); inside it below. */}
      {role.award ? (
        <p
          className="absolute -top-8 right-3 z-10 flex size-24 flex-col items-center justify-center rounded-full border-[1.5px] swatch border-ink bg-hazard p-3 text-center text-[0.72rem] font-semibold leading-tight shadow-paper sm:-top-10 sm:size-32 xl:-right-6 sm:text-[0.8rem]"
          style={{ rotate: "10deg" }}
        >
          <Award className="mb-1 size-5" aria-hidden="true" />
          {role.award}
        </p>
      ) : null}

      <div className="grid gap-8 lg:grid-cols-[17rem_1fr] lg:gap-12">
        <header>
          <div className="flex flex-wrap items-center gap-2">
            <Sticker>{role.period}</Sticker>
            {role.current ? (
              <span className="swatch rounded-[3px] bg-olive px-2 py-1 font-mono text-[11px] font-medium uppercase leading-none tracking-[0.08em]">
                Current
              </span>
            ) : null}
          </div>
          <h3
            id={id}
            className="mt-4 font-display text-6xl font-extrabold uppercase leading-[0.85]"
          >
            {role.company}
          </h3>
          <p className="mt-2 text-lg font-semibold leading-snug">{role.role}</p>
          <p className="text-sm text-ink-3">
            {role.location}
            {role.via ? ` · via ${role.via}` : ""}
          </p>
          <p
            className="mt-6 max-w-[22ch] font-type text-[1.02rem] leading-snug text-ink-2"
          >
            <span className="sr-only">What I took away: </span>
            &ldquo;{role.lesson}&rdquo;
          </p>
        </header>

        <div className="min-w-0">
          <p className={cn("max-w-[62ch] text-lg leading-relaxed", role.award && "lg:pr-24")}>
            {role.summary}
          </p>

          <ul className="mt-7 grid gap-4 sm:grid-cols-3" aria-label={`${role.company} in numbers`}>
            {role.metrics.map((m, i) => (
              <li key={m.label}>
                <ContainerCard
                  name={containerName(role.company, i + 1)}
                  state={role.current ? "running" : "exited"}
                  tone={tones[i % tones.length]}
                  className="h-full"
                >
                  <p className="font-display text-5xl font-extrabold leading-none tabular-nums">
                    {m.value}
                  </p>
                  <p className="mt-2 text-sm leading-snug">{m.label}</p>
                  {/* The live deployment reads like a Grafana bar gauge, 0–100. */}
                  {role.current && PERCENT.test(m.value) ? (
                    <span
                      aria-hidden="true"
                      data-gauge={m.value}
                      className="mt-auto block pt-3"
                    >
                      <span className="block h-1 overflow-hidden rounded-full bg-ink/15">
                        <span className="block h-full bg-ink/70" style={{ width: m.value }} />
                      </span>
                    </span>
                  ) : null}
                </ContainerCard>
              </li>
            ))}
          </ul>

          <ul className="mt-8 max-w-[68ch] list-disc space-y-2 pl-5 leading-relaxed text-ink-2 marker:text-ink-3">
            {role.points.map((pt) => (
              <li key={pt}>{pt}</li>
            ))}
          </ul>

          <ul className="mt-6 flex flex-wrap gap-1.5" aria-label={`${role.company} stack`}>
            {role.tech.map((t) => (
              <li key={t}>
                <Chip className="px-2.5 py-0.5 text-xs">{t}</Chip>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </article>
  );
}

export function Experience() {
  const newestFirst = [...roles].reverse();

  return (
    <section id="experience" aria-labelledby="experience-title" className="py-24 sm:py-32">
      <Shell>
        <SectionTitle id="experience-title" aside="where I've been deployed">
          Deployments
        </SectionTitle>
        <CareerGraph />

        <div className="mt-14 space-y-16 sm:space-y-20">
          {newestFirst.map((role, i) => (
            <RoleSheet key={role.id} role={role} index={i} />
          ))}
        </div>

        <ContainerCard
          name={initials(education.school)}
          state="exited"
          tone="concrete"
          className="mx-auto mt-16 max-w-xl"
          style={{ rotate: "-1deg" }}
        >
          <h3 className="font-display text-3xl font-extrabold uppercase leading-none sm:pt-1">
            Education
          </h3>
          <p className="mt-3 text-lg font-semibold leading-snug">{education.degree}</p>
          <p className="text-ink-2">
            {education.school} · {education.period} ·{" "}
            <span className="whitespace-nowrap">{education.grade}</span>
          </p>
        </ContainerCard>
      </Shell>
    </section>
  );
}
