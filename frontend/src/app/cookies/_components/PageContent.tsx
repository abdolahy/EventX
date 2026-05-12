"use client";

// Static Cookie Policy page. Purely marketing/legal content — no data
// fetching, no forms, no state. Framer Motion is only used for the
// subtle "fade in on scroll" polish.

import { Navbar, Footer } from "@/components/landing";
import { motion } from "framer-motion";
import { iconRegistry } from "@/design-system/icons/iconRegistry";

export function PageContent() {
  return (
    <div className="min-h-screen bg-[var(--color-bg)] flex flex-col relative overflow-hidden">
      {/* Background Effects */}
      <div className="absolute inset-0 pointer-events-none bg-gradient-to-b from-[var(--color-bg)] via-[var(--color-bg-soft)]/50 to-[var(--color-surface-soft)]/30" />
      <div className="absolute pointer-events-none top-1/4 left-1/4 w-[600px] h-[600px] bg-[var(--color-accent)]/10 rounded-full blur-[120px]" />
      <div className="absolute pointer-events-none bottom-1/4 right-1/4 w-[500px] h-[500px] bg-[var(--color-accent-strong)]/10 rounded-full blur-[100px]" />

      <Navbar />

      <main className="flex-1 pt-24 pb-16 relative z-10">
        <div className="container mx-auto px-4 max-w-4xl">
          {/* Header */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
            className="text-center mb-12"
          >
            <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-white/5 border border-white/10 mb-6">
              <iconRegistry.cookie className="w-4 h-4 text-[var(--color-accent)]" />
              <span className="text-sm text-[var(--color-text-muted)]">Legal</span>
            </div>
            <h1
              className="text-4xl font-bold text-[var(--color-text)] mb-4"
              style={{ fontFamily: "var(--font-heading), serif" }}
            >
              Cookie Policy
            </h1>
            <p className="text-[var(--color-text-muted)] max-w-2xl mx-auto">
              Last updated: April 15, 2026
            </p>
          </motion.div>

          {/* Content */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.1 }}
            className="bg-[var(--color-surface)] border border-[var(--color-border)] border border-[var(--color-border)] p-8 md:p-10 space-y-8"
          >
            <section>
              <div className="flex items-center gap-3 mb-4">
                <div className="h-10 w-10 rounded-xl bg-[var(--color-accent)]/20 flex items-center justify-center">
                  <iconRegistry.info className="w-5 h-5 text-[var(--color-accent)]" />
                </div>
                <h2 className="text-xl font-bold text-white">What Are Cookies</h2>
              </div>
              <p className="text-white/70 leading-relaxed">
                Cookies are small text files that are placed on your computer or mobile device 
                when you visit a website. They are widely used to make websites work more efficiently 
                and provide information to the owners of the site. Cookies enhance user experience 
                by remembering your preferences and enabling certain features.
              </p>
            </section>

            <section>
              <div className="flex items-center gap-3 mb-4">
                <div className="h-10 w-10 rounded-xl bg-[var(--color-accent)]/20 flex items-center justify-center">
                  <iconRegistry.settings className="w-5 h-5 text-[var(--color-accent)]" />
                </div>
                <h2 className="text-xl font-bold text-white">How We Use Cookies</h2>
              </div>
              <p className="text-white/70 leading-relaxed mb-3">
                We use cookies for the following purposes:
              </p>
              <ul className="list-disc list-inside text-white/70 space-y-1 ml-4">
                <li><strong>Essential cookies:</strong> Required for the website to function properly</li>
                <li><strong>Preference cookies:</strong> Remember your settings and preferences</li>
                <li><strong>Analytics cookies:</strong> Help us understand how visitors interact with our site</li>
                <li><strong>Authentication cookies:</strong> Keep you logged in during your session</li>
              </ul>
            </section>

            <section>
              <div className="flex items-center gap-3 mb-4">
                <div className="h-10 w-10 rounded-xl bg-[var(--color-accent)]/20 flex items-center justify-center">
                  <iconRegistry.clock className="w-5 h-5 text-[var(--color-accent)]" />
                </div>
                <h2 className="text-xl font-bold text-white">Cookie Duration</h2>
              </div>
              <p className="text-white/70 leading-relaxed">
                Session cookies are temporary and expire when you close your browser. 
                Persistent cookies remain on your device for a set period or until you delete them. 
                Most authentication cookies expire after 24 hours for security purposes, while 
                preference cookies may last up to 30 days.
              </p>
            </section>

            <section>
              <div className="flex items-center gap-3 mb-4">
                <div className="h-10 w-10 rounded-xl bg-[var(--color-accent)]/20 flex items-center justify-center">
                  <iconRegistry.shield className="w-5 h-5 text-[var(--color-accent)]" />
                </div>
                <h2 className="text-xl font-bold text-white">Third-Party Cookies</h2>
              </div>
              <p className="text-white/70 leading-relaxed">
                We may allow third-party service providers to place cookies on your device 
                for analytics and security purposes. These include trusted partners that help 
                us analyze site traffic and detect fraudulent activity. We do not sell your 
                cookie data to advertising networks.
              </p>
            </section>

            <section>
              <div className="flex items-center gap-3 mb-4">
                <div className="h-10 w-10 rounded-xl bg-[var(--color-accent)]/20 flex items-center justify-center">
                  <iconRegistry.trash className="w-5 h-5 text-[var(--color-accent)]" />
                </div>
                <h2 className="text-xl font-bold text-white">Managing Cookies</h2>
              </div>
              <p className="text-white/70 leading-relaxed">
                Most web browsers allow you to control cookies through their settings. 
                You can usually find these settings in the &quot;Options&quot; or &quot;Preferences&quot; menu 
                of your browser. You can delete existing cookies and configure your browser 
                to reject new cookies. Note that disabling cookies may affect your experience 
                on our platform.
              </p>
            </section>

            <section className="pt-4 border-t border-white/10">
              <p className="text-white/50 text-sm">
                If you have any questions about our Cookie Policy, please contact us at privacy@evento.com
              </p>
            </section>
          </motion.div>
        </div>
      </main>

      <Footer />
    </div>
  );
}
