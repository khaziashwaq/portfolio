import type { Metadata, Viewport } from "next";
import { JetBrains_Mono, Inter, Space_Grotesk } from "next/font/google";
import "./globals.css";

const jetbrainsMono = JetBrains_Mono({
  variable: "--font-jetbrains-mono",
  subsets: ["latin"],
  display: "swap",
});

const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
  display: "swap",
});

const spaceGrotesk = Space_Grotesk({
  variable: "--font-space-grotesk",
  subsets: ["latin"],
  display: "swap",
});

export const metadata: Metadata = {
  title: "Ashwaq Khazi — Software Engineer",
  description:
    "Software engineer at Inspera, previously HSBC. Builder of Dogear, a social network for readers. Focused on accessible products, secure full-stack systems, and software that makes things simpler.",
  icons: {
    icon: "/favicon.svg",
  },
};

export const viewport: Viewport = {
  themeColor: "#09090b",
  colorScheme: "dark",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${jetbrainsMono.variable} ${inter.variable} ${spaceGrotesk.variable} dark h-full antialiased`}
    >
      <body className="h-full bg-background text-foreground font-sans overflow-hidden">
        {children}
      </body>
    </html>
  );
}
