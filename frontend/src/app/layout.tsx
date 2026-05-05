// Next.js root layout. Everything in the app is wrapped by this file.

import type { Metadata } from "next";
import "./globals.css";
import { Providers } from "@/providers/Providers";
import FloatingChat from "@/components/FloatingChat";
import Script from "next/script";

export const metadata: Metadata = {
  title: "EventX — Book Your Events",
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
      className="dark min-h-full antialiased"
    >
      <body className="min-h-full flex flex-col" suppressHydrationWarning>
        <Script
          async
          src="https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=ca-pub-9280436569218720"
          crossOrigin="anonymous"
          strategy="afterInteractive"
        />
        <Providers>{children}<FloatingChat /></Providers>
      </body>
    </html>
  );
}
