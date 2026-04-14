import type { Metadata } from "next";
import { Inter, Space_Grotesk, Playfair_Display, Source_Sans_3, DM_Sans } from "next/font/google";
import "./globals.css";
import { Providers } from "@/providers/Providers";

const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
  weight: ["300", "400", "500", "600", "700", "800", "900"],
});

const spaceGrotesk = Space_Grotesk({
  variable: "--font-space-grotesk",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
});

/* ─── Humble Design Fonts ─── */

const heading = Playfair_Display({
  variable: "--font-heading",
  subsets: ["latin"],
  weight: ["500", "600", "700"],
});

const paragraph = Source_Sans_3({
  variable: "--font-paragraph",
  subsets: ["latin"],
  weight: ["400", "500", "600"],
});

const page = DM_Sans({
  variable: "--font-page",
  subsets: ["latin"],
  weight: ["400", "500", "700"],
});

export const metadata: Metadata = {
  title: "Ubook — Premium Event Platform",
  description: "Discover conferences, workshops, and experiences. A warm, premium event collaboration workspace.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      data-theme="dark"
      suppressHydrationWarning
      className={`${inter.variable} ${spaceGrotesk.variable} ${heading.variable} ${paragraph.variable} ${page.variable} dark h-full antialiased`}
    >
      <body className="min-h-full flex flex-col" suppressHydrationWarning>
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}
