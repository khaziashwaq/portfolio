import type { NoteTone } from "@/components/scrapbook/primitives";

/**
 * Every word on /ugc lives here. Name, email and location come from site.ts.
 *
 * A demo's card turns into a video when public/ugc/<id>.mp4 exists
 * (1080x1920 H.264, ideally under 10 MB); public/ugc/<id>.jpg is its cover.
 */

export interface Demo {
  /** File name in public/ugc/, without the extension. */
  id: string;
  brand: string;
  format: string;
  /** The video's opening line, shown on the card until the video is ready. */
  hook: string;
  tone: NoteTone;
}

export const ugc = {
  meta: {
    title: "Ashwaq Khazi — Tech videos by a real engineer",
    description:
      "Ashwaq Khazi is a software engineer who makes short vertical videos that show people why your app is worth trying.",
  },
  header: {
    tag: "UGC",
    links: [
      { label: "Demos", href: "#demos" },
      { label: "What you get", href: "#offer" },
      { label: "Why me", href: "#why" },
    ],
    cta: "Work with me",
  },
  hero: {
    /** Each line sits on its own yellow block. */
    title: ["Tech videos by", "a real engineer"],
    intro:
      "I'm Ashwaq Khazi. I build software for a living, and I make short videos that show people why your app is worth trying.",
    email: "Email me",
    demos: "Watch the demos",
    /** The big video: public/ugc/<video>.mp4, with public/ugc/<cover>.jpg over it. */
    video: "intro",
    cover: "intro",
    videoName: "intro",
  },
  demos: {
    title: "Demos",
    aside: "seven apps, seven styles",
    note: "These are spec videos, made to show my style. The brands didn't sponsor or commission them.",
    pending: "in production",
    items: [
      {
        id: "wispr-flow",
        brand: "Wispr Flow",
        format: "Talking to camera",
        hook: "I stopped typing my prompts",
        tone: "hazard",
      },
      {
        id: "cap",
        brand: "Cap",
        format: "Problem, then fix",
        hook: "Quick call to discuss the bug? No.",
        tone: "concrete",
      },
      {
        id: "coderabbit",
        brand: "CodeRabbit",
        format: "Product walkthrough",
        hook: "I let AI roast my code before my senior could",
        tone: "flare",
      },
      {
        id: "daily-dev",
        brand: "daily.dev",
        format: "Day in the life",
        hook: "How I keep up with tech without trying",
        tone: "olive",
      },
      {
        id: "raycast",
        brand: "Raycast",
        format: "Two-character skit",
        hook: "Junior dev vs senior dev",
        tone: "steel",
      },
      {
        id: "emergent",
        brand: "Emergent",
        format: "Honest test",
        hook: "Can AI do my job? I tested it",
        tone: "flare",
      },
      {
        id: "netlify",
        brand: "Netlify",
        format: "Screen recording",
        hook: "Your project is still on localhost?",
        tone: "manila",
      },
    ] as Demo[],
  },
  offer: {
    title: "What you get",
    items: [
      { figure: "9:16", text: "One vertical video, ready for Reels, TikTok and Shorts" },
      { figure: "20–30s", text: "About as long as people will watch" },
      { figure: "2 cuts", text: "One finished, one without music for your ads team" },
      { figure: "CC", text: "Captions on screen, readable with the sound off" },
    ],
  },
  why: {
    title: "Why work with me",
    items: [
      {
        icon: "code",
        title: "I'm a working engineer",
        text: "I'm a software engineer at Inspera, and was at HSBC before that. I understand what your product does.",
        tone: "hazard",
      },
      {
        icon: "test",
        title: "I test it first",
        text: "I use the product before I film it, and only say what I found.",
        tone: "steel",
      },
      {
        icon: "ship",
        title: "I build apps too",
        text: "I've made my own side projects, so I know how hard it is to get someone to try one.",
        tone: "flare",
      },
      {
        icon: "captions",
        title: "Made for everyone",
        text: "Accessibility is part of my day job, so clear captions come as standard.",
        tone: "olive",
      },
    ] as { icon: "code" | "test" | "ship" | "captions"; title: string; text: string; tone: NoteTone }[],
    proof: { question: "Want proof?", link: "See the software I've built" },
  },
  contact: {
    title: "Got an app?",
    text: "Send me the link and what you want people to do. I'll reply with video ideas and a price.",
    email: "Email me",
    include: {
      title: "Good to include",
      items: [
        "A link to your app",
        "Who it's for",
        "What you want viewers to do",
        "Where the video will run, and by when",
      ],
    },
  },
};
