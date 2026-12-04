"use client";

import { MotionConfig } from "framer-motion";
import { Carousel, useCarousel } from "@/components/carousel";
import { Dock } from "@/components/dock";
import {
  PhilosophySlide,
  AscentSlide,
  ChallengesSlide,
  ContactSlide,
  PersonalSlide,
} from "@/components/slides";

export default function Home() {
  const { activeIndex, direction, goToSection, next, prev } = useCarousel();

  return (
    <MotionConfig reducedMotion="user">
      <main>
        <h1 className="sr-only">Ashwaq Khazi, software engineer</h1>
        <Carousel
          activeIndex={activeIndex}
          direction={direction}
          onNext={next}
          onPrev={prev}
        >
          <PhilosophySlide />
          <AscentSlide />
          <ChallengesSlide />
          <ContactSlide />
          <PersonalSlide />
        </Carousel>
      </main>
      <Dock
        activeIndex={activeIndex}
        onNavigate={goToSection}
        onNext={next}
        onPrev={prev}
      />
    </MotionConfig>
  );
}
