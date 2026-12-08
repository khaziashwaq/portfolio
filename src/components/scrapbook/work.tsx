import type { CSSProperties } from "react";
import Image from "next/image";
import { projects, type Project } from "@/content/site";
import { repoLanguages } from "@/lib/github";
import { cn } from "@/lib/utils";
import { LoopVideo } from "./loop-video";
import { Chip, OutLink, Screws, SectionTitle, Shell, Sticker } from "./primitives";

/** How each featured piece sits on the page: grid placement and tilt. */
const LAYOUT: Record<
  string,
  { cell: string; rotate: number; maxWidth?: string }
> = {
  keymuse: { cell: "lg:col-span-7", rotate: -1.2 },
  calmcove: { cell: "lg:col-span-5 lg:mt-24", rotate: 1.6 },
  taronishe: {
    cell: "lg:col-span-4 lg:mt-8",
    rotate: 2,
    maxWidth: "max-w-[19rem]",
  },
  dogear: { cell: "lg:col-span-8 lg:mt-20", rotate: -0.8 },
  thriftshop: { cell: "lg:col-span-8 lg:col-start-3", rotate: 1 },
};

const FEATURED = ["keymuse", "calmcove", "taronishe", "dogear", "thriftshop"];

function Print({ project }: { project: Project }) {
  const media = project.media!;
  const layout = LAYOUT[project.slug];

  return (
    <figure
      className={cn("lift relative bg-print p-3.5 shadow-paper", layout.maxWidth)}
      style={{ rotate: `${layout.rotate}deg` } as CSSProperties}
    >
      <Screws size={11} inset={2} />
      {media.kind === "video" ? (
        <LoopVideo media={media} label={project.name} />
      ) : media.cropTop ? (
        <div className="relative aspect-[1918/950] overflow-hidden">
          <Image
            src={media.src}
            alt={media.alt}
            fill
            sizes="(min-width: 1024px) 60vw, 100vw"
            className="object-cover object-bottom"
          />
        </div>
      ) : (
        <Image
          src={media.src}
          alt={media.alt}
          width={media.width}
          height={media.height}
          sizes="(min-width: 1024px) 60vw, 100vw"
          className="block h-auto w-full"
        />
      )}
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

function FeaturedPiece({ project }: { project: Project }) {
  const layout = LAYOUT[project.slug];
  const id = `work-${project.slug}`;

  return (
    <article aria-labelledby={id} className={cn("min-w-0", layout.cell)}>
      <Print project={project} />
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
    (p): p is Project => Boolean(p?.media),
  );
  const rest = projects.filter((p) => !FEATURED.includes(p.slug));

  return (
    <section id="work" aria-labelledby="work-title" className="py-24 sm:py-32">
      <Shell>
        <SectionTitle id="work-title" aside="things I've built, bolted down">
          Field work
        </SectionTitle>

        <div className="mt-16 grid gap-x-12 gap-y-20 lg:grid-cols-12 lg:gap-y-24">
          {featured.map((p) => (
            <FeaturedPiece key={p.slug} project={p} />
          ))}
        </div>

        <IndexCard items={rest} />
      </Shell>
    </section>
  );
}
