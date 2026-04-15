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

export const metadata: Metadata = {
  title: "Evento — Premium Event Platform",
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
      className="dark h-full antialiased"
    >
      <body className="min-h-full flex flex-col" suppressHydrationWarning>
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}
