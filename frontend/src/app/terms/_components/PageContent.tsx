"use client";

// Static Terms of Service page. Long-form legal content rendered as
// animated sections. Paired with `cookies/page.tsx` and
// `privacy-policy/page.tsx` under the "legal" footer group.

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
              <iconRegistry.scale className="w-4 h-4 text-[var(--color-accent)]" />
              <span className="text-sm text-[var(--color-text-muted)]">Legal</span>
            </div>
            <h1
              className="text-4xl font-bold text-[var(--color-text)] mb-4"
              style={{ fontFamily: "var(--font-heading), serif" }}
            >
              Terms & Conditions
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
                  <iconRegistry.fileText className="w-5 h-5 text-[var(--color-accent)]" />
                </div>
                <h2 className="text-xl font-bold text-white">Acceptance of Terms</h2>
              </div>
              <p className="text-white/70 leading-relaxed">
                By accessing or using EventX, you agree to be bound by these Terms & Conditions. 
                If you disagree with any part of the terms, you may not access the service. 
                These terms apply to all users, including visitors, registered users, and organizers.
              </p>
            </section>

            <section>
              <div className="flex items-center gap-3 mb-4">
                <div className="h-10 w-10 rounded-xl bg-[var(--color-accent)]/20 flex items-center justify-center">
                  <iconRegistry.users className="w-5 h-5 text-[var(--color-accent)]" />
                </div>
                <h2 className="text-xl font-bold text-white">User Accounts</h2>
              </div>
              <p className="text-white/70 leading-relaxed">
                When you create an account with us, you must provide accurate and complete information. 
                You are responsible for safeguarding your account credentials and for any activities 
                or actions under your account. You agree to notify us immediately of any unauthorized 
                use of your account.
              </p>
            </section>

            <section>
              <div className="flex items-center gap-3 mb-4">
                <div className="h-10 w-10 rounded-xl bg-[var(--color-accent)]/20 flex items-center justify-center">
                  <iconRegistry.calendar className="w-5 h-5 text-[var(--color-accent)]" />
                </div>
                <h2 className="text-xl font-bold text-white">Event Booking</h2>
              </div>
              <p className="text-white/70 leading-relaxed">
                When you book an event through our platform, you agree to comply with the event 
                organizer&apos;s terms and conditions. All bookings are subject to availability and 
                confirmation. Cancellations must be made in accordance with the organizer&apos;s 
                cancellation policy. We are not responsible for event cancellations or changes 
                made by organizers.
              </p>
            </section>

            <section>
              <div className="flex items-center gap-3 mb-4">
                <div className="h-10 w-10 rounded-xl bg-[var(--color-accent)]/20 flex items-center justify-center">
                  <iconRegistry.alertTriangle className="w-5 h-5 text-[var(--color-accent)]" />
                </div>
                <h2 className="text-xl font-bold text-white">Prohibited Activities</h2>
              </div>
              <p className="text-white/70 leading-relaxed mb-3">
                You agree not to engage in any of the following prohibited activities:
              </p>
              <ul className="list-disc list-inside text-white/70 space-y-1 ml-4">
                <li>Violating any applicable laws or regulations</li>
                <li>Impersonating any person or entity</li>
                <li>Transmitting any harmful code or malware</li>
                <li>Spamming, phishing, or harvesting user data</li>
                <li>Attempting to breach security measures</li>
              </ul>
            </section>

            <section>
              <div className="flex items-center gap-3 mb-4">
                <div className="h-10 w-10 rounded-xl bg-[var(--color-accent)]/20 flex items-center justify-center">
                  <iconRegistry.check className="w-5 h-5 text-[var(--color-accent)]" />
                </div>
                <h2 className="text-xl font-bold text-white">Limitation of Liability</h2>
              </div>
              <p className="text-white/70 leading-relaxed">
                EventX shall not be liable for any indirect, incidental, special, consequential, 
                or punitive damages resulting from your use of or inability to use the service. 
                We do not guarantee the accuracy, completeness, or usefulness of any event information 
                provided by organizers.
              </p>
            </section>

            <section>
              <div className="flex items-center gap-3 mb-4">
                <div className="h-10 w-10 rounded-xl bg-[var(--color-accent)]/20 flex items-center justify-center">
                  <iconRegistry.scale className="w-5 h-5 text-[var(--color-accent)]" />
                </div>
                <h2 className="text-xl font-bold text-white">Changes to Terms</h2>
              </div>
              <p className="text-white/70 leading-relaxed">
                We reserve the right to modify or replace these terms at any time. We will 
                provide notice of significant changes by posting the new terms on this page. 
                Your continued use of the service after any changes constitutes acceptance 
                of the new terms.
              </p>
            </section>

            <section className="pt-4 border-t border-white/10">
              <p className="text-white/50 text-sm">
                If you have any questions about these Terms & Conditions, please contact us at legal@evento.com
              </p>
            </section>
          </motion.div>
        </div>
      </main>

      <Footer />
    </div>
  );
}
