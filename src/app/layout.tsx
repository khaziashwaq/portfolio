import type { Metadata, Viewport } from "next";
import { Geist_Mono, Handjet, Host_Grotesk, Special_Elite } from "next/font/google";
import { person } from "@/content/site";
import "./globals.css";

const handjet = Handjet({
  variable: "--font-handjet",
  subsets: ["latin"],
});

/** Typewriter face for field notes and asides. */
const specialElite = Special_Elite({
  variable: "--font-special-elite",
  subsets: ["latin"],
  weight: "400",
});

const hostGrotesk = Host_Grotesk({
  variable: "--font-host-grotesk",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

/** Applies a saved light/dark choice before first paint; dark is the server default. */
const themeScript = `try{var t=localStorage.getItem("theme");if(t==="light"||t==="dark")document.documentElement.dataset.theme=t}catch(e){}`;

const title = `${person.name} — ${person.headline}`;
const description =
  "Ashwaq Khazi is a forward deployed engineer — a software engineer at Inspera (previously HSBC) who works across the stack in React, Next.js, TypeScript, Go, Java and Spring Boot, building accessible, reliable software.";

export const metadata: Metadata = {
  title,
  description,
  icons: { icon: "/favicon.svg" },
  openGraph: { title, description, type: "website" },
  twitter: { card: "summary", title, description },
};

export const viewport: Viewport = {
  themeColor: "#121311",
};

const jsonLd = {
  "@context": "https://schema.org",
  "@type": "Person",
  name: person.name,
  jobTitle: person.role,
  worksFor: { "@type": "Organization", name: person.company },
  email: `mailto:${person.email}`,
  address: {
    "@type": "PostalAddress",
    addressLocality: person.city,
    addressCountry: "IN",
  },
  alumniOf: {
    "@type": "CollegeOrUniversity",
    name: "Pune Institute of Computer Technology",
  },
  sameAs: Object.values(person.links),
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    // Dark by default; the script below swaps in a saved choice before first paint.
    <html
      lang="en"
      data-theme="dark"
      suppressHydrationWarning
      className={`${handjet.variable} ${specialElite.variable} ${hostGrotesk.variable} ${geistMono.variable}`}
    >
      <head>
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
        />
        {/* A plain inline script runs during parsing, before first paint. (next/script's
            beforeInteractive is queued and runs later, which flashes the wrong theme.) */}
        <script dangerouslySetInnerHTML={{ __html: themeScript }} />
      </head>
      <body className="min-h-dvh">
        <a
          href="#main"
          className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[100] focus:bg-ink focus:px-4 focus:py-2 focus:text-paper"
        >
          Skip to content
        </a>
        {children}
      </body>
    </html>
  );
}
