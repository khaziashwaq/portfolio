import type { Metadata, Viewport } from "next";
import {
  Archivo,
  Inter,
  Instrument_Serif,
  JetBrains_Mono,
} from "next/font/google";
import { person } from "@/content/site";
import "./globals.css";

const archivo = Archivo({
  variable: "--font-archivo",
  subsets: ["latin"],
  axes: ["wdth"],
});

const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
});

const instrumentSerif = Instrument_Serif({
  variable: "--font-instrument-serif",
  subsets: ["latin"],
  weight: "400",
  style: ["normal", "italic"],
});

const jetbrainsMono = JetBrains_Mono({
  variable: "--font-jetbrains-mono",
  subsets: ["latin"],
});

const description =
  "Ashwaq Khazi is a software engineer at Inspera (previously HSBC) who works across the stack — React, Next.js, TypeScript, Go, Java and Spring Boot — turning messy problems into calm, accessible software.";

export const metadata: Metadata = {
  title: "Ashwaq Khazi — Software Engineer",
  description,
  icons: { icon: "/favicon.svg" },
  openGraph: {
    title: "Ashwaq Khazi — Noise in, signal out.",
    description,
    type: "website",
  },
  twitter: {
    card: "summary",
    title: "Ashwaq Khazi — Software Engineer",
    description,
  },
};

export const viewport: Viewport = {
  themeColor: "#efebe2",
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

// Runs before paint: return visitors (this session) and reduced-motion users skip the intro.
const introScript = `try{if(sessionStorage.getItem('ak-intro')||matchMedia('(prefers-reduced-motion: reduce)').matches){document.documentElement.classList.add('intro-seen')}sessionStorage.setItem('ak-intro','1')}catch(e){}`;

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      suppressHydrationWarning
      className={`${archivo.variable} ${inter.variable} ${instrumentSerif.variable} ${jetbrainsMono.variable} antialiased`}
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: introScript }} />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
        />
      </head>
      <body className="grain min-h-dvh bg-paper text-ink">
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
