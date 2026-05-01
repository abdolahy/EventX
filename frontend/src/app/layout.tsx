// Next.js root layout. Everything in the app is wrapped by this file.
//
// Kept intentionally tiny: we declare metadata + the <html>/<body>
// shell and hand off to `<Providers>` for the real work (react-query,
// auth, error boundary, toaster, tooltips). `suppressHydrationWarning`
// is set because we force `data-theme="dark"` server-side and the
// theme switcher may adjust it client-side.

import type { Metadata } from "next";
import "./globals.css";
import { Providers } from "@/providers/Providers";
import NavigationProgress from "@/components/NavigationProgress";
import FloatingChat from "@/components/FloatingChat";
import { Suspense } from "react";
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
        <Suspense fallback={null}><NavigationProgress /></Suspense>
        <Providers>{children}<FloatingChat /></Providers>
      </body>
    </html>
  );
}
