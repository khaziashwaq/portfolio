import { BackToTop } from "@/components/scrapbook/back-to-top";
import { CommandPalette } from "@/components/scrapbook/command-palette";
import { Contact } from "@/components/scrapbook/contact";
import { Experience } from "@/components/scrapbook/experience";
import { Hero } from "@/components/scrapbook/hero";
import { Stack } from "@/components/scrapbook/stack";
import { TopBar } from "@/components/scrapbook/top-bar";
import { Work } from "@/components/scrapbook/work";

export default function Home() {
  return (
    <>
      <TopBar />
      <main id="main">
        <Hero />
        <Work />
        <Experience />
        <Stack />
        <Contact />
      </main>
      <BackToTop />
      <CommandPalette />
    </>
  );
}
