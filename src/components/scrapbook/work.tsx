import Image from "next/image";
import { ArrowDown, ArrowUpRight, FileCode2, RotateCcw, UserCheck } from "lucide-react";
import { projects, type FlowStep, type Project } from "@/content/site";
import { repoLanguages } from "@/lib/github";
import { cn } from "@/lib/utils";
import { Chip, OutLink, Screws, SectionTitle, Shell, Sticker } from "./primitives";

/** Featured, in order: two to a row from md, every print in the same 16:9 frame. */
const FEATURED = ["softwarefactory", "keymuse", "calmcove", "taronishe", "dogear", "thriftshop"];

/** Each print's tilt, by position: the two in a row lean apart. */
const TILT = [-1, 0.8, 0.7, -0.9, -0.6, 1];

/** Sized in em, so the whole graph scales with its frame like a picture. */
const node =
  "inline-flex items-center gap-[0.35em] whitespace-nowrap rounded-[0.3em] border px-[0.55em] py-[0.32em] leading-none";

/** A node of the drawn graph, styled as LangGraph Studio draws them. */
function Step({ step }: { step: FlowStep }) {
  if (typeof step !== "string" && "parallel" in step) {
    return (
      <span className="flex flex-col gap-[0.25em] rounded-[0.45em] border border-dashed border-ink/30 p-[0.25em]">
        {step.parallel.map((name) => (
          <span key={name} className={cn(node, "border-ink/30 bg-card text-ink")}>
            {name}
          </span>
        ))}
      </span>
    );
  }
  if (typeof step !== "string") {
    return (
      <span className={cn(node, "border-hazard bg-card font-semibold text-hazard")}>
        <UserCheck className="size-[1em]" />
        {step.gate}
      </span>
    );
  }
  if (step.startsWith("__")) {
    return <span className={cn(node, "rounded-full border-dashed border-ink/35 text-ink-3")}>{step}</span>;
  }
  return <span className={cn(node, "border-ink/30 bg-card text-ink")}>{step}</span>;
}

/**
 * A project with no screenshot shows its workflow graph instead, drawn from
 * its own source: lanes read top to bottom, left to right, on a dark canvas
 * (as Studio's) in both themes. Type is set in container units, so it fills
 * the same 16:9 frame as the screenshots at every width. It is one picture
 * to assistive tech, named by the flow's alt text.
 */
function FlowCanvas({ project }: { project: Project }) {
  const flow = project.flow!;
  return (
    <div
      role="img"
      aria-label={flow.alt}
      className="term absolute inset-0 flex flex-col font-mono text-[2.3cqw]"
    >
      <div className="flex items-center justify-between gap-[1em] border-b border-rule bg-card px-[1em] py-[0.45em] text-[0.85em] text-ink-2">
        <span className="inline-flex min-w-0 items-center gap-[0.5em]">
          <FileCode2 className="size-[1.1em] shrink-0" />
          <span className="truncate">{flow.source}</span>
        </span>
        <span className="inline-flex shrink-0 items-center gap-[0.5em]">
          <UserCheck className="size-[1.1em] text-hazard" />
          waits for a person
        </span>
      </div>
      <div
        data-canvas
        className="flex min-h-0 flex-1 items-center justify-center"
        style={{
          backgroundImage: "radial-gradient(rgb(255 255 255 / 0.1) 1px, transparent 1.5px)",
          backgroundSize: "1.4em 1.4em",
        }}
      >
        <div className="flex items-start gap-x-[2.6em]">
          {flow.lanes.map((lane, i) => (
            <ol key={i} className="flex flex-col items-center">
              {lane.map((step, j) => (
                <li key={j} className="relative flex flex-col items-center">
                  {j > 0 ? <ArrowDown className="my-[0.15em] size-[0.85em] text-ink-3" /> : null}
                  <Step step={step} />
                  {/* The lane goes on at the top of the next one. */}
                  {j === lane.length - 1 && i < flow.lanes.length - 1 ? (
                    <ArrowUpRight className="absolute bottom-[0.3em] left-full ml-[0.4em] size-[1em] text-ink-3" />
                  ) : null}
                </li>
              ))}
            </ol>
          ))}
        </div>
      </div>
      <div className="flex items-center gap-[0.5em] border-t border-rule bg-card px-[1em] py-[0.45em] text-[0.85em] text-ink-2">
        <RotateCcw className="size-[1.1em] shrink-0 text-ink-3" />
        {flow.loop}
      </div>
    </div>
  );
}

function Print({ project, tilt }: { project: Project; tilt: number }) {
  const media = project.media;
  // Where the capture tool left an overlay, scale up from the bottom until it is off the top.
  const crop = media?.cropTop
    ? {
        scale: String(media.height / (media.height - media.cropTop)),
        transformOrigin: `${media.focusX ?? 50}% 100%`,
      }
    : undefined;

  return (
    <figure className="lift relative bg-print p-3.5 shadow-paper" style={{ rotate: `${tilt}deg` }}>
      <Screws size={11} inset={2} />
      <div data-frame className="@container relative aspect-video overflow-hidden">
        {media ? (
          <Image
            src={media.src}
            alt={media.alt}
            fill
            sizes="(min-width: 1152px) 560px, (min-width: 768px) 50vw, 100vw"
            className="object-cover"
            style={crop}
          />
        ) : (
          <FlowCanvas project={project} />
        )}
      </div>
    </figure>
  );
}

function Links({ project }: { project: Project }) {
  const links = [
    project.live && { href: project.live, label: "Live site" },
    project.github && { href: project.github, label: "Code" },
    project.paper && { href: project.paper, label: "Paper" },
  ].filter(Boolean) as { href: string; label: string }[];

  if (!links.length) {
    return project.status ? (
      <p className="font-type text-sm text-ink-2">{project.status.toLowerCase()}</p>
    ) : null;
  }
  return (
    <ul className="flex flex-wrap gap-x-5 gap-y-1">
      {links.map((l) => (
        <li key={l.href}>
          <OutLink
            href={l.href}
            className="font-medium underline decoration-ink/30 hover:decoration-ink"
          >
            {l.label}
            <span className="sr-only"> for {project.name}</span>
          </OutLink>
        </li>
      ))}
    </ul>
  );
}

const percent = (share: number) => `${(share * 100).toFixed(1)}%`;

/** GitHub's language bar for the project's repository, from GitHub's own byte counts. */
async function RepoLanguages({ project }: { project: Project }) {
  const languages = project.github ? await repoLanguages(project.github) : null;
  if (!languages) return null;
  const top = languages.slice(0, 3);
  const other = languages.slice(3).reduce((sum, l) => sum + l.share, 0);
  const color = (c: string | null) => c ?? "var(--ink-3)";

  return (
    <div className="mt-5 max-w-md" data-languages={project.slug}>
      <div aria-hidden="true" className="flex h-1.5 gap-px overflow-hidden rounded-full">
        {languages
          .filter((l) => l.share >= 0.005)
          .map((l) => (
            <span key={l.name} style={{ flex: `${l.share} 1 0`, backgroundColor: color(l.color) }} />
          ))}
      </div>
      <ul
        aria-label={`${project.name} languages, from GitHub`}
        className="mt-2 flex flex-wrap gap-x-3.5 gap-y-1 font-mono text-[11px] text-ink-2"
      >
        {top.map((l) => (
          <li key={l.name} className="inline-flex items-center gap-1.5">
            <span
              aria-hidden="true"
              className="size-2 rounded-full"
              style={{ backgroundColor: color(l.color) }}
            />
            {l.name} <span className="text-ink-3">{percent(l.share)}</span>
          </li>
        ))}
        {other >= 0.0005 ? (
          <li className="inline-flex items-center gap-1.5">
            <span aria-hidden="true" className="size-2 rounded-full bg-ink-3" />
            Other <span className="text-ink-3">{percent(other)}</span>
          </li>
        ) : null}
      </ul>
    </div>
  );
}

function FeaturedPiece({ project, index }: { project: Project; index: number }) {
  const id = `work-${project.slug}`;

  return (
    <article aria-labelledby={id} className="min-w-0">
      <Print project={project} tilt={TILT[index % TILT.length]} />
      <div className="mt-6 max-w-[60ch] px-1">
        {project.kind ? <Sticker>{project.kind}</Sticker> : null}
        <h3
          id={id}
          className="mt-3 font-display text-[2.75rem] font-extrabold uppercase leading-[0.9] sm:text-5xl"
        >
          {project.name}
        </h3>
        <p className="mt-2 text-lg font-semibold leading-snug">{project.tagline}</p>
        <p className="mt-2 leading-relaxed text-ink-2">{project.solution}</p>
        {project.stack?.length ? (
          <ul className="mt-4 flex flex-wrap gap-1.5" aria-label={`${project.name} stack`}>
            {project.stack.map((s) => (
              <li key={s}>
                <Chip className="px-2.5 py-0.5 text-xs">{s}</Chip>
              </li>
            ))}
          </ul>
        ) : null}
        <RepoLanguages project={project} />
        <div className="mt-4">
          <Links project={project} />
        </div>
      </div>
    </article>
  );
}

/** Everything else, written up on a ruled index card. */
function IndexCard({ items }: { items: Project[] }) {
  return (
    <div
      className="relative mt-24 bg-card shadow-paper sm:mx-6 lg:mx-auto lg:max-w-4xl"
      style={{ rotate: "-0.6deg" }}
    >
      <Screws />
      <div
        className="relative px-6 pb-8 pt-8 sm:pl-20 sm:pr-10"
        style={{
          backgroundImage:
            "linear-gradient(to bottom, transparent 39px, rgb(70 100 130 / 0.2) 39px 40px)",
          backgroundSize: "100% 40px",
          backgroundPositionY: "12px",
        }}
      >
        {/* index-card margin rule */}
        <span
          aria-hidden="true"
          className="absolute inset-y-0 left-12 hidden w-px bg-signal/70 sm:block"
        />
        <h3 className="font-display text-4xl font-extrabold uppercase leading-none">
          Also built
        </h3>
        <ul className="mt-6 divide-y divide-ink/10">
          {items.map((p) => (
            <li
              key={p.slug}
              className="grid gap-x-6 gap-y-1 py-4 sm:grid-cols-[11rem_1fr_auto] sm:items-baseline"
            >
              <p className="text-lg font-semibold leading-tight">{p.name}</p>
              <div>
                <p className="leading-snug">{p.tagline}</p>
                {p.role ? <p className="mt-0.5 text-sm text-ink-3">{p.role}</p> : null}
              </div>
              <Links project={p} />
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}

export function Work() {
  const bySlug = new Map(projects.map((p) => [p.slug, p]));
  const featured = FEATURED.map((s) => bySlug.get(s)).filter(
    (p): p is Project => Boolean(p?.media || p?.flow),
  );
  const rest = projects.filter((p) => !FEATURED.includes(p.slug));

  return (
    <section id="work" aria-labelledby="work-title" className="py-24 sm:py-32">
      <Shell>
        <SectionTitle id="work-title" aside="things I've built, bolted down">
          Field work
        </SectionTitle>

        <div className="mt-16 grid gap-y-20 md:grid-cols-2 md:gap-x-10 lg:gap-x-12 lg:gap-y-24">
          {featured.map((p, i) => (
            <FeaturedPiece key={p.slug} project={p} index={i} />
          ))}
        </div>

        <IndexCard items={rest} />
      </Shell>
    </section>
  );
}
