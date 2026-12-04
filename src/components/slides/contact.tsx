"use client";

import { motion } from "framer-motion";
import { ArrowUpRight } from "lucide-react";
import { Slide, SlideHeader } from "@/components/carousel";

const ease = [0.25, 0.1, 0.25, 1] as const;

const links = [
  {
    label: "LinkedIn",
    handle: "in/ashwaq-khazi",
    href: "https://www.linkedin.com/in/ashwaq-khazi/",
  },
  {
    label: "GitHub",
    handle: "@khaziashwaq",
    href: "https://github.com/khaziashwaq",
  },
  { label: "X", handle: "@khazi_ashwaq", href: "https://x.com/khazi_ashwaq" },
  {
    label: "Email",
    handle: "Say hello",
    href: "mailto:ashwaqkhazi1729@gmail.com",
  },
];

export function ContactSlide() {
  return (
    <Slide id="contact">
      <div className="grid-bg pointer-events-none absolute inset-0" aria-hidden="true" />

      <div className="relative mx-auto flex min-h-full w-full max-w-6xl items-center px-6 pt-12 sm:px-12 sm:pt-16 lg:px-16">
        <div className="grid w-full gap-10 lg:grid-cols-12 lg:gap-16">
          <div className="lg:col-span-6">
            <SlideHeader
              index="04"
              eyebrow="Contact"
              title="Interested in building ambitious things together?"
              lede="I'm always open to discussing new opportunities, engineering challenges, or ways to contribute to your team."
            />
          </div>

          <motion.ul
            className="self-end border-t border-border-strong lg:col-span-6"
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.45, delay: 0.15, ease }}
          >
            {links.map((link, i) => {
              const external = !link.href.startsWith("mailto");
              return (
                <motion.li
                  key={link.label}
                  className="border-b border-border"
                  initial={{ opacity: 0, x: 12 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ duration: 0.35, delay: 0.2 + i * 0.06, ease }}
                >
                  <a
                    href={link.href}
                    target={external ? "_blank" : undefined}
                    rel={external ? "noopener noreferrer" : undefined}
                    className="group flex min-h-16 items-center justify-between gap-4 px-1 py-4 transition-colors duration-200 hover:bg-white/3 sm:px-3"
                  >
                    <span className="font-display text-2xl font-semibold tracking-tight transition-transform duration-200 group-hover:translate-x-1 sm:text-3xl">
                      {link.label}
                    </span>
                    <span className="flex items-center gap-3">
                      <span className="font-mono text-label text-subtle transition-colors group-hover:text-muted-foreground">
                        {link.handle}
                      </span>
                      <ArrowUpRight
                        className="h-5 w-5 text-subtle transition-all duration-200 group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-accent-color"
                        aria-hidden="true"
                      />
                    </span>
                    {external && <span className="sr-only">(opens in a new tab)</span>}
                  </a>
                </motion.li>
              );
            })}
          </motion.ul>
        </div>
      </div>
    </Slide>
  );
}
