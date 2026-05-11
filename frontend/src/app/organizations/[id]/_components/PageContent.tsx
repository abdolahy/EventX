"use client";

// Public organization profile page.
//
// Shows the org header (with owner/member/pending badges and a
// context-aware CTA), a grid of upcoming/past events, and standard
// footer. Data loading lives in `useOrgDetail` so this file is just
// composition and a couple of early-return branches.

import { useProgressRouter } from "@/hooks/useProgressRouter";
import { useState } from "react";
import { showNavProgress } from "@/lib/showNavProgress";
import { iconRegistry } from "@/design-system/icons/iconRegistry";
import { Navbar, Footer } from "@/components/landing";
import { Button } from "@/components/ui/button";
import { useOrgDetail } from "../_hooks/useOrgDetail";
import { OrgDetailHeader } from "./OrgDetailHeader";
import { UpcomingEventsCard } from "./UpcomingEventsCard";
import { PastEventsCard } from "./PastEventsCard";
import { MembersListCard } from "./MembersListCard";
import { OrgDetailLoading, OrgDetailNotFound } from "./OrgDetailStates";

import dynamic from "next/dynamic";

const SignupModal = dynamic(() => import("@/components/auth/SignupModal").then((m) => m.SignupModal), { ssr: false });
export function PageContent() {
  const router = useProgressRouter();
  const [showSignup, setShowSignup] = useState(false);
  const d = useOrgDetail();

  if (d.loading || d.authLoading) return <OrgDetailLoading />;
  if (!d.org) return <OrgDetailNotFound />;

  return (
    <div className="min-h-screen bg-[var(--color-bg)] flex flex-col relative overflow-hidden">
      {/* Background glow */}
      <div className="absolute inset-0 bg-gradient-to-b from-[var(--color-bg)] via-[var(--color-bg-soft)]/50 to-[var(--color-surface-soft)]/30" />
      <div className="absolute top-1/4 left-1/4 w-[600px] h-[600px] bg-[var(--color-accent)]/10 rounded-full blur-[120px]" />
      <div className="absolute bottom-1/4 right-1/4 w-[500px] h-[500px] bg-[var(--color-accent-strong)]/10 rounded-full blur-[100px]" />

      <Navbar />
      <main className="flex-1 pt-20 pb-16 relative z-10">
        <div className="container mx-auto px-4 max-w-5xl">
          <div className="mb-6">
            <Button
              variant="outline"
              size="sm"
              onClick={() => { showNavProgress(); router.push("/organizations"); }}
              className="border-white/20 text-white/70 hover:bg-white/10"
            >
              <iconRegistry.arrowLeft className="w-4 h-4 mr-2" />
              Back to Organizations
            </Button>
          </div>

          <OrgDetailHeader
            org={d.org}
            isOwner={d.isOwner}
            isAdmin={d.isAdmin}
            isLoggedIn={!!d.user}
            joining={d.joining}
            leaving={d.leaving}
            onJoin={d.handleJoin}
            onLeave={d.handleLeave}
            onSignup={() => setShowSignup(true)}
          />

          <div className="grid gap-6 md:grid-cols-2">
            <UpcomingEventsCard
              events={d.upcomingEvents}
              isAdmin={d.isAdmin}
              cancellingEventId={d.cancellingEventId}
              onAdminCancel={d.handleAdminCancelEvent}
            />
            <PastEventsCard events={d.pastEvents} />
          </div>

          <MembersListCard members={d.org.members} />
        </div>
      </main>
      <Footer />
      {showSignup && <SignupModal onClose={() => setShowSignup(false)} />}
    </div>
  );
}
