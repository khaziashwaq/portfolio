/**
 * Every fact on the site lives here. Sources: the owner's CV
 * (Ashwaq_Khazi.pdf), the previous portfolio copy in this repo, the owner's
 * brief, and public GitHub repos under github.com/khaziashwaq. Nothing here is
 * invented — if a link isn't public, it's omitted rather than guessed.
 */

export const person = {
  name: "Ashwaq Khazi",
  /** How the owner presents himself on the site (his brief). */
  headline: "Forward Deployed Engineer",
  /** Job title on the CV. */
  role: "Software Engineer",
  company: "Inspera",
  /** Employer that places him at Inspera. */
  via: "SA Technologies",
  location: "Pune, India",
  city: "Pune",
  timeZone: "Asia/Kolkata",
  email: "ashwaqkhazi1729@gmail.com",
  links: {
    github: "https://github.com/khaziashwaq",
    linkedin: "https://www.linkedin.com/in/ashwaq-khazi/",
    goodreads: "https://www.goodreads.com/user/show/162685763",
    medium: "https://medium.com/@ashwaqkhazi1729",
    substack: "https://ashwaqkhazi.substack.com",
  },
};

export const principles = [
  {
    title: "Pragmatism",
    text: "Do it right, but also do it before the coffee gets cold.",
  },
  {
    title: "Distillation",
    text: "Engineering is removing unnecessary complexity to reveal the core of a problem and its solution.",
  },
  {
    title: "End-user centricity",
    text: "Reduce friction for users, because frustration shouldn't be part of UX.",
  },
  {
    title: "Intellectual humility",
    text: "Learn from people smarter than me. Thankfully, the tech industry makes that very easy.",
  },
];

export const interests = [
  "AI-powered products",
  "Developer tools",
  "Automation",
  "Side projects",
  "Accessibility",
  "System design",
];

export type Place =
  "Inspera" | "HSBC" | "BitGlaze" | "Side projects" | "Research";
export type ToolGroup = "Interface" | "Services" | "Delivery";

/** The rack — skills from the CV. `at` = where the CV/site ties it to real work. */
export const stack: {
  name: string;
  group: ToolGroup;
  at: Place[];
}[] = [
  // Interface
  { name: "React", group: "Interface", at: ["Inspera", "BitGlaze"] },
  { name: "Next.js", group: "Interface", at: ["Inspera", "BitGlaze"] },
  { name: "TypeScript", group: "Interface", at: ["Inspera", "BitGlaze"] },
  { name: "JavaScript", group: "Interface", at: [] },
  { name: "Redux", group: "Interface", at: ["Inspera"] },
  { name: "Tailwind CSS", group: "Interface", at: ["BitGlaze"] },
  { name: "Radix UI", group: "Interface", at: ["BitGlaze"] },
  { name: "Storybook", group: "Interface", at: ["BitGlaze"] },
  { name: "WCAG 2.2", group: "Interface", at: ["Inspera"] },
  // Services
  { name: "Java", group: "Services", at: ["HSBC"] },
  { name: "Spring Boot", group: "Services", at: ["HSBC"] },
  { name: "REST APIs", group: "Services", at: ["HSBC", "Inspera"] },
  { name: "Microservices", group: "Services", at: ["HSBC"] },
  { name: "Go", group: "Services", at: ["Inspera", "BitGlaze"] },
  { name: "Node.js", group: "Services", at: ["Side projects"] },
  { name: "Python", group: "Services", at: ["Research"] },
  { name: "SQL", group: "Services", at: [] },
  { name: "MySQL", group: "Services", at: [] },
  { name: "Firestore", group: "Services", at: ["Side projects"] },
  // Delivery
  { name: "AWS Lambda", group: "Delivery", at: ["Inspera"] },
  { name: "AWS S3", group: "Delivery", at: ["Inspera"] },
  { name: "AWS SQS", group: "Delivery", at: ["Inspera"] },
  { name: "CloudFront", group: "Delivery", at: ["Inspera"] },
  { name: "Docker", group: "Delivery", at: ["HSBC"] },
  { name: "Kubernetes", group: "Delivery", at: ["HSBC"] },
  { name: "Jenkins", group: "Delivery", at: ["HSBC"] },
  { name: "CI/CD", group: "Delivery", at: ["HSBC"] },
];

export const education = {
  degree: "B.E., Electronics & Telecommunication Engineering",
  school: "Pune Institute of Computer Technology",
  period: "2019 — 2023",
  grade: "CGPA 9.24 / 10",
};

export interface Role {
  id: string;
  company: string;
  via?: string;
  location: string;
  role: string;
  period: string;
  summary: string;
  metrics: { value: string; label: string }[];
  points: string[];
  tech: string[];
  lesson: string;
  current?: boolean;
  award?: string;
}

/** Chronological, oldest first. */
export const roles: Role[] = [
  {
    id: "bitglaze",
    company: "BitGlaze",
    location: "Nashik",
    role: "Frontend Developer Intern",
    period: "Jan 2023 — Apr 2023",
    summary:
      "Built Glaze UI, the company's open-source React component library, and a Next.js BI dashboard.",
    metrics: [
      { value: "17", label: "Accessible, customizable components in Glaze UI" },
      { value: "npm", label: "Published to npm and documented in Storybook" },
      {
        value: "BI",
        label: "Interactive visualisations in a Next.js dashboard",
      },
    ],
    points: [
      "Built Glaze UI, the company's open-source React component library: 17 accessible, customizable components in TypeScript, Tailwind CSS and Radix UI, documented in Storybook and published to npm.",
      "Built a Next.js dashboard with interactive BI visualizations, helping teams make faster and more informed decisions.",
    ],
    tech: [
      "TypeScript",
      "React",
      "Tailwind CSS",
      "Radix UI",
      "Storybook",
      "Next.js",
    ],
    lesson: "Accessible components are a product, not a side effect.",
  },
  {
    id: "hsbc",
    company: "HSBC",
    location: "Pune",
    role: "Software Engineer",
    period: "Aug 2023 — Jun 2025",
    summary:
      "Banking-grade APIs for Asia Pacific operations — and the Circle of Excellence award for high-performance APIs and stability during peak traffic.",
    metrics: [
      {
        value: "15+",
        label: "Spring Boot REST APIs shipped — operational errors down 15%",
      },
      {
        value: "30%",
        label: "Less deployment time: Docker, Kubernetes and Jenkins CI/CD",
      },
      {
        value: "10+",
        label: "Production releases — issue-resolution time down 22%",
      },
    ],
    points: [
      "Shipped 15+ Spring Boot REST APIs for APAC banking operations, cutting operational errors by 15%.",
      "Containerized microservices with Docker and Kubernetes and automated Jenkins CI/CD, cutting deployment time by 30%.",
      "Delivered 10+ production releases and resolved production issues, cutting issue-resolution time by 22%.",
      "Received the Circle of Excellence award for high-performance APIs and stability during peak traffic.",
    ],
    tech: [
      "Java",
      "Spring Boot",
      "Microservices",
      "Docker",
      "Kubernetes",
      "Jenkins",
    ],
    lesson: "API governance at banking-grade scale.",
    award: "Circle of Excellence award",
  },
  {
    id: "inspera",
    company: "Inspera",
    via: "SA Technologies",
    location: "Pune",
    role: "Software Engineer",
    period: "Jun 2025 — Present",
    summary:
      "Reliability, authoring and accessibility for a high-concurrency exam lockdown and proctoring platform — on AWS.",
    metrics: [
      {
        value: "30%",
        label: "More stable under high concurrency (exam lockdown platform)",
      },
      {
        value: "25%",
        label: "Faster content-management turnaround in authoring",
      },
      {
        value: "40%",
        label: "More WCAG 2.2 AA compliance coverage, meeting the EAA",
      },
    ],
    points: [
      "Shipped reliability fixes for the exam lockdown platform, improving stability under high concurrency by 30%.",
      "Built and maintained content-authoring interfaces in React, Redux and Next.js, cutting content-management turnaround time by 25%.",
      "Worked with AWS: Lambda for serverless functions, S3 for asset storage, SQS for event-driven messaging, and CloudFront for content delivery.",
      "Led the web accessibility initiative, driving WCAG 2.2 AA adoption across multiple products to meet European Accessibility Act (EAA) requirements and raising compliance coverage by 40%.",
    ],
    tech: [
      "React",
      "Redux",
      "Next.js",
      "TypeScript",
      "AWS Lambda",
      "S3",
      "SQS",
      "CloudFront",
    ],
    lesson: "Building accessible products at enterprise scale.",
    current: true,
  },
];

/** A screenshot. Every print shows its media in the same 16:9 frame. */
export interface Media {
  src: string;
  /** Intrinsic pixel size of the asset. */
  width: number;
  height: number;
  alt: string;
  /** Source pixels hidden at the top, where the capture tool left an overlay. */
  cropTop?: number;
  /** Where the sides are trimmed when the top is (0 = all from the right, 100 = all from the left). Default 50. */
  focusX?: number;
}

/**
 * One step of a workflow graph. A string is a node; `gate` is a node where the
 * run stops until a person decides; `parallel` nodes run at the same time.
 */
export type FlowStep = string | { gate: string } | { parallel: string[] };

/** A project's own workflow graph, drawn where there is no screenshot. */
export interface Flow {
  /** The file in the project's repo that defines the graph. */
  source: string;
  /** The graph in order, a lane (column, read top to bottom) per stretch. */
  lanes: FlowStep[][];
  /** The edges that loop back, in one line. */
  loop: string;
  /** The whole graph in words, for screen readers. */
  alt: string;
}

export interface Project {
  slug: string;
  name: string;
  tagline: string;
  /** Omitted where the original copy never stated one — nothing is invented. */
  problem?: string;
  solution: string;
  role?: string;
  stack?: string[];
  github?: string;
  live?: string;
  status?: string;
  decisions?: string[];
  paper?: string;
  /** Screenshot or recording supplied by the owner; featured projects have one, or a flow. */
  media?: Media;
  flow?: Flow;
  /** Short label for the sticker on a featured piece. */
  kind?: string;
}

export const projects: Project[] = [
  /*
   * Software Factory: added at the owner's request (2026-12-08). Copy from the
   * repo's README and agent-workflow/README.md. It has no screenshot, so its
   * print is its LangGraph graph, node for node from agent-workflow/src/graph.ts
   * (the main path; the handoff when the round budget runs out is left out).
   */
  {
    slug: "softwarefactory",
    name: "Software Factory",
    tagline: "Turns a ticket into a reviewed, tested draft PR, with a person at both gates.",
    solution:
      "Point it at a Git repository and a ticket: text, a GitHub issue or a Jira key. A LangGraph workflow checks the ticket is ready, plans the change and waits for an engineer to approve it. Then it codes in an isolated worktree, runs the repo's own checks, has three reviewers critique the diff and fixes what they find, verifies user-visible changes in a real browser with Playwright, and asks again before opening a draft PR. It never merges.",
    role: "Personal project",
    stack: [
      "TypeScript",
      "LangGraph",
      "Claude Agent SDK",
      "Copilot SDK",
      "Playwright",
      "Python",
      "FastAPI",
    ],
    github: "https://github.com/khaziashwaq/softwarefactory",
    kind: "Agent workflow · runs locally",
    flow: {
      source: "agent-workflow/src/graph.ts",
      lanes: [
        ["__start__", "intake", "gather_context", "check_readiness", "write_spec", { gate: "authorize" }],
        [
          "prepare",
          "code",
          "checks",
          { parallel: ["review_security", "review_quality", "review_frontend"] },
          "triage",
        ],
        ["run_e2e", "commit", { gate: "publish_gate" }, "publish", "finish", "__end__"],
      ],
      loop: "a failed check, review or browser run goes back to code",
      alt: "Software Factory's workflow graph: intake, gather context, check readiness and write the spec, then a person authorizes the plan. Prepare a worktree, code and run the checks; security, quality and frontend reviews run in parallel, then triage. Browser tests, commit, then a person approves the push; publish the draft PR and finish. A failed check, review or browser run goes back to code.",
    },
  },
  {
    slug: "keymuse",
    name: "KeyMuse",
    tagline: "An interactive piano practice studio in the browser.",
    problem:
      "Learning a song on the piano usually means juggling sheet music, a metronome and guesswork about which notes you missed.",
    solution:
      "Search for a song, open it in a falling-note studio, pick a starting point and a hand, then play. Wait mode holds each note until you play it; Continuous mode plays along at your tempo and records what you miss. Input comes from a microphone (pitch detection runs locally), a MIDI keyboard, the computer keyboard or the on-screen keys.",
    role: "Personal project",
    stack: ["React", "TypeScript", "Vite", "Web Audio", "Web MIDI", "Vitest"],
    github: "https://github.com/khaziashwaq/KeyMuse",
    live: "https://key-muse-nine.vercel.app",
    kind: "Web app · live",
    media: {
      src: "/keymuse.png",
      width: 1901,
      height: 1079,
      alt: "KeyMuse's Discover screen: today's piece, Brahms' Intermezzo Op. 118 No. 2, with a Start practising button above falling notes landing on an on-screen piano keyboard.",
    },
  },
  {
    slug: "movemate",
    name: "MoveMate",
    tagline: "Find a roommate. Sell the sofa. One place for moving.",
    problem:
      "Moving means hunting for a roommate on one site and offloading or buying furniture on another.",
    solution:
      "A single platform for finding roommates and buying or selling furniture, built on the Next.js App Router with Supabase for data and auth, React Query on the client, validated forms and map-based browsing.",
    role: "Personal project",
    stack: [
      "Next.js",
      "TypeScript",
      "Supabase",
      "React Query",
      "Zod",
      "Leaflet",
    ],
    github: "https://github.com/khaziashwaq/MoveMate",
  },
  {
    slug: "tabmind",
    name: "TabMind",
    tagline: "AI-assisted browser tab management.",
    problem: "Forty open tabs is not a workflow — it's a pile.",
    solution:
      "A browser companion that uses AI to help manage and make sense of open tabs.",
    role: "Personal project",
    stack: ["Browser extension", "AI"],
    status: "No public link yet",
  },
  {
    slug: "apiext",
    name: "API Dev Extension",
    tagline: "API testing and debugging, where developers already are.",
    problem:
      "Switching tools to fire a request or inspect a response breaks flow.",
    solution: "A developer-focused extension for testing and debugging APIs.",
    role: "Personal project",
    stack: ["Extension", "HTTP", "Developer tools"],
    status: "No public link yet",
  },
  {
    slug: "calmcove",
    name: "CalmCove",
    tagline: "AI-powered mental health journaling with community sharing.",
    solution:
      "A full-stack journaling app — Next.js with Node.js API routes, Firestore and Google OAuth — with LLaMA 3.1 mood insights via Groq, kept on track by prompt guardrails. Deployed with a community story feed.",
    decisions: [
      "User-data APIs verify Firebase ID tokens server-side with the Admin SDK.",
      "Private pages gated behind Next.js middleware.",
      "Groq LLaMA 3.1 via serverless routes for low-latency mood insights, with prompt guardrails.",
    ],
    role: "Personal project",
    stack: [
      "Next.js",
      "Node.js",
      "TypeScript",
      "Firebase",
      "Firestore",
      "Groq",
    ],
    github: "https://github.com/khaziashwaq/CalmCove",
    live: "https://calmcove.vercel.app",
    kind: "Full stack · live",
    media: {
      src: "/calmcove.png",
      width: 1918,
      height: 1079,
      cropTop: 120,
      alt: "CalmCove's home page: the headline “You don't have to face it alone.” beside an illustration of a person resting on a rocky island, with Explore Resources and Start Journaling buttons.",
    },
  },
  /*
   * Dogear, Taronishé and Thriftshop: the owner supplied screenshots and asked
   * for them to be featured, then their repos and live sites (2026-12-08).
   * Copy below describes only what those captures show; no stack or dates
   * are given because none were supplied (the language bars come from GitHub).
   * Taronishé's phone recording was replaced, at the owner's request, by a
   * capture of its live landing page at 1920 × 1080 (2026-12-08).
   */
  {
    slug: "dogear",
    name: "Dogear",
    tagline: "A reading tracker for people who annotate.",
    solution:
      "Books live on shelves (read, reading, want to read) and move between them by drag and drop, alongside marginalia, lists, a reading diary and a yearly reading goal.",
    github: "https://github.com/khaziashwaq/dogear",
    live: "https://dogear-page.vercel.app",
    kind: "Web app · live",
    media: {
      src: "/dogear.png",
      width: 1900,
      height: 1079,
      alt: "Dogear's home screen: a wooden bookcase with three shelves labelled Read, Reading and Want to read, each holding book spines, beside a sidebar with Marginalia, Lists and Diary.",
    },
  },
  {
    slug: "thriftshop",
    name: "Thriftshop",
    tagline: "A store for pre-owned fashion.",
    solution:
      "Browse second-hand pieces, search by brand, item or colour, and filter by category, size and brand. Every listing shows its brand, condition and price, and can be saved for later.",
    github: "https://github.com/khaziashwaq/clothingstore",
    live: "https://thriftystore.vercel.app",
    kind: "E-commerce · live",
    media: {
      src: "/thriftshop.png",
      width: 1895,
      height: 1079,
      cropTop: 120,
      focusX: 35,
      alt: "Thriftshop's Shop page: search and filter controls for category and size on the left, and product photos of an Acne Studios T-shirt, a North Face puffer and a Bering riding jacket, each marked Excellent and priced at ₹4,500.",
    },
  },
  {
    slug: "taronishe",
    name: "Taronishé",
    tagline: "An online storefront for a patisserie.",
    solution:
      "A storefront for handcrafted desserts: the creations, the story behind them and custom cakes, each cake shown up close with its price, and a bag to order from.",
    github: "https://github.com/khaziashwaq/bakedecommerce",
    live: "https://taronishe.vercel.app",
    kind: "E-commerce · live",
    media: {
      src: "/taronishe.png",
      width: 1920,
      height: 1080,
      alt: "Taronishé's landing page: “Indulgence in every bite.” in large serif type on a wine-red ground with an Explore the collection button, beside an arched photo of chocolate being poured over a strawberry-topped cupcake.",
    },
  },
  {
    slug: "glazeui",
    name: "Glaze UI",
    tagline:
      "An accessible, type-safe React component library with zero friction.",
    solution:
      "BitGlaze's open-source React component library: 17 accessible, customizable components in TypeScript, Tailwind CSS and Radix UI — documented in Storybook and published to npm.",
    decisions: [
      "Built on Radix UI for correct accessibility out of the box.",
      "TypeScript generics for a safer, scalable component API.",
      "Every component documented in Storybook before it ships.",
    ],
    role: "Built at BitGlaze",
    stack: [
      "TypeScript",
      "React",
      "Tailwind CSS",
      "Radix UI",
      "Storybook",
      "npm",
    ],
    github: "https://github.com/Rugz007/glaze-ui",
  },
  {
    slug: "research",
    name: "Hybrid Dense–Sparse IR",
    tagline: "Information retrieval on code-mixed Banglish social media text.",
    solution:
      "Co-developed a Python retrieval pipeline that fuses BM25 with a fine-tuned multilingual Sentence Transformer via Reciprocal Rank Fusion — a 38% MAP@10 gain over BM25, ranked 6th in the FIRE 2025 shared task. Published in CEUR-WS Vol. 4173.",
    decisions: [
      "Sparse + dense: BM25 for exact terms, a multilingual Sentence Transformer for meaning across Bangla–English code-mixing.",
      "Reciprocal Rank Fusion to merge the two rankings without score calibration.",
    ],
    role: "Co-author · FIRE 2025",
    stack: [
      "Python",
      "BM25",
      "Sentence Transformers",
      "Reciprocal Rank Fusion",
    ],
    paper: "https://ceur-ws.org/Vol-4173/T3-7.pdf",
  },
];

export const hobbies = [
  {
    name: "MMA",
    text: "I follow the UFC closely and have recently started doing bag work and shadow boxing.",
  },
  {
    name: "Bouldering",
    text: "An intermediate climber who enjoys cracking the beta.",
  },
  {
    name: "Keyboard",
    text: "Self-taught. Currently learning Für Elise — a nice break from screen time.",
  },
  {
    name: "Gym",
    text: "Five days a week on a push, pull, legs, arms, chest & back split.",
  },
];

export const learning = {
  title: "System Design Architecture",
  source: "ByteByteGo",
  text: "Distributed systems patterns, load balancing, database sharding, and microservices at scale.",
  tags: ["Distributed Systems", "Load Balancing", "Sharding", "Microservices"],
};

export const writing = {
  title: "A Nietzschean Ascent",
  href: "https://medium.com/@ashwaqkhazi1729/a-nietzschean-ascent-c676279fa2a5",
};
