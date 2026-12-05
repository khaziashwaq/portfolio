import { MotionConfig } from "framer-motion";
import { Intro } from "@/components/almanac/intro";
import { Cursor } from "@/components/almanac/cursor";
import { Rail } from "@/components/almanac/rail";
import { Hero } from "@/components/almanac/hero";
import { Skills } from "@/components/almanac/skills";
import { Ascent } from "@/components/almanac/ascent";
import { Work } from "@/components/almanac/work";
import { OffClock } from "@/components/almanac/off-clock";
import { Contact } from "@/components/almanac/contact";
import { getLibrary } from "@/lib/goodreads";

// Re-render at most every 6h so the Goodreads shelf stays fresh (ISR).
export const revalidate = 21600;

export default async function Home() {
  const library = await getLibrary();

  return (
    <MotionConfig reducedMotion="user">
      <Intro />
      <Cursor />
      <Rail />
      <main id="main">
        <Hero />
        <Skills />
        <Ascent />
        <Work />
        <OffClock library={library} />
        <Contact />
      </main>
    </MotionConfig>
  );
}
