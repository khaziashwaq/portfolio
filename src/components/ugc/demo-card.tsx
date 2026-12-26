import type { Demo } from "@/content/ugc";
import { Screws, noteBg } from "@/components/scrapbook/primitives";
import { publicFileUrl } from "@/lib/build-info";
import { cn } from "@/lib/utils";
import { VideoFrame } from "./video-frame";

/**
 * One 9:16 demo. It is a video once public/ugc/<id>.mp4 exists; until then, a
 * coloured plate with the video's opening line. Files are looked up when the
 * page is rendered: on each load in dev, at build time in production.
 */
export function DemoCard({ demo, pending }: { demo: Demo; pending: string }) {
  const video = publicFileUrl(`ugc/${demo.id}.mp4`);

  return (
    <li data-demo={demo.id} className="@container flex w-[68vw] shrink-0 snap-start flex-col sm:w-60 lg:w-auto">
      {/* First in reading order so the brand introduces its card; drawn below it. */}
      <div className="order-last mt-3">
        <h3 className="text-lg font-semibold leading-snug tracking-[-0.01em]">{demo.brand}</h3>
        <p className="text-sm text-ink-2">{demo.format}</p>
      </div>

      {video ? (
        <VideoFrame
          src={video}
          poster={publicFileUrl(`ugc/${demo.id}.jpg`)}
          name={demo.brand}
          sizes="(min-width: 1024px) 280px, (min-width: 640px) 240px, 68vw"
        />
      ) : (
        // The outline is on its own element: inside a swatch, ink is dark in both themes.
        <div className="aspect-[9/16] overflow-hidden rounded-[10px] border-[1.5px] border-ink shadow-paper">
          <div
            className={cn(
              noteBg[demo.tone],
              "relative flex h-full flex-col justify-between px-[9.5cqi] pb-[17cqi] pt-[18cqi]",
            )}
          >
            <Screws size={11} inset={7} />
            <p className="font-display text-[17cqi] font-bold uppercase leading-[0.87]">
              {demo.hook}
            </p>
            <p className="font-type text-sm leading-none text-ink-2">{pending}</p>
          </div>
        </div>
      )}
    </li>
  );
}
