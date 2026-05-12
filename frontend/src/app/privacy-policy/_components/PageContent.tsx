"use client";

// Static Privacy Policy page. Same shape as the Cookies and Terms
// pages — navbar, animated content sections, footer. Update the copy
// here when the backend changes what data it collects or retains.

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
              <iconRegistry.shield className="w-4 h-4 text-[var(--color-accent)]" />
              <span className="text-sm text-[var(--color-text-muted)]">Legal</span>
            </div>
            <h1
              className="text-4xl font-bold text-[var(--color-text)] mb-4"
              style={{ fontFamily: "var(--font-heading), serif" }}
            >
              Privacy Policy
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
                  <iconRegistry.database className="w-5 h-5 text-[var(--color-accent)]" />
                </div>
                <h2 className="text-xl font-bold text-white">Information We Collect</h2>
              </div>
              <p className="text-white/70 leading-relaxed">
                We collect information you provide directly to us, including your name, email address, 
                profile information, and any other information you choose to provide. We also collect 
                information about your use of our services, including event preferences, booking history, 
                and interaction data.
              </p>
            </section>

            <section>
              <div className="flex items-center gap-3 mb-4">
                <div className="h-10 w-10 rounded-xl bg-[var(--color-accent)]/20 flex items-center justify-center">
                  <iconRegistry.lock className="w-5 h-5 text-[var(--color-accent)]" />
                </div>
                <h2 className="text-xl font-bold text-white">How We Use Your Information</h2>
              </div>
              <p className="text-white/70 leading-relaxed">
                We use the information we collect to provide, maintain, and improve our services, 
                to process your bookings, to send you technical notices and support messages, 
                and to respond to your comments and questions. We also use it to personalize 
                your experience and deliver tailored event recommendations.
              </p>
            </section>

            <section>
              <div className="flex items-center gap-3 mb-4">
                <div className="h-10 w-10 rounded-xl bg-[var(--color-accent)]/20 flex items-center justify-center">
                  <iconRegistry.share className="w-5 h-5 text-[var(--color-accent)]" />
                </div>
                <h2 className="text-xl font-bold text-white">Information Sharing</h2>
              </div>
              <p className="text-white/70 leading-relaxed">
                We do not share your personal information with third parties except as described 
                in this policy. We may share information with event organizers when you EventX 
                their events, and with service providers who perform services on our behalf. 
                We may also share information if required by law.
              </p>
            </section>

            <section>
              <div className="flex items-center gap-3 mb-4">
                <div className="h-10 w-10 rounded-xl bg-[var(--color-accent)]/20 flex items-center justify-center">
                  <iconRegistry.eye className="w-5 h-5 text-[var(--color-accent)]" />
                </div>
                <h2 className="text-xl font-bold text-white">Your Rights</h2>
              </div>
              <p className="text-white/70 leading-relaxed">
                You have the right to access, update, or delete your personal information. 
                You can do this through your account settings or by contacting us. You may also 
                opt out of receiving promotional communications from us by following the 
                instructions in those messages.
              </p>
            </section>

            <section>
              <div className="flex items-center gap-3 mb-4">
                <div className="h-10 w-10 rounded-xl bg-[var(--color-accent)]/20 flex items-center justify-center">
                  <iconRegistry.bell className="w-5 h-5 text-[var(--color-accent)]" />
                </div>
                <h2 className="text-xl font-bold text-white">Changes to This Policy</h2>
              </div>
              <p className="text-white/70 leading-relaxed">
                We may update this privacy policy from time to time. We will notify you of any 
                changes by posting the new policy on this page and updating the &quot;Last updated&quot; date. 
                You are advised to review this policy periodically for any changes.
              </p>
            </section>

            <section className="pt-4 border-t border-white/10">
              <p className="text-white/50 text-sm">
                If you have any questions about this Privacy Policy, please contact us at privacy@evento.com
              </p>
            </section>
          </motion.div>
        </div>
      </main>

      <Footer />
    </div>
  );
}
