"use client";

// Organization owner's dashboard.
//
// Shows the org's events (published + drafts), membership requests
// waiting for approval, and the current member roster. Organizations
// are now auto-approved — no admin step. Access control (redirects
// for unauthenticated users, non-organizers, and super admins) lives
// inside `useOrgDashboard`.

import { useState } from "react";
import { AnimatePresence } from "framer-motion";
import { Navbar } from "@/components/landing";
import { CreateOrgPrompt } from "./_components/CreateOrgPrompt";
import { OrgHeroHeader } from "./_components/OrgHeroHeader";
import { OrgTabs, type OrgTabKey } from "./_components/OrgTabs";
import { EventsTab } from "./_components/EventsTab";
import { MembersTab } from "./_components/MembersTab";
import { useOrgDashboard } from "./_hooks/useOrgDashboard";

export default function OrgDashboard() {
  const d = useOrgDashboard();
  const [activeTab, setActiveTab] = useState<OrgTabKey>("events");

  if (d.loading || d.authLoading || !d.user?.isOrganizer || d.user?.role === "SUPER_ADMIN") {
    return (
      <div className="min-h-screen bg-[var(--color-bg)]">
        <Navbar />
        <div className="pt-24 text-center text-white/60">Loading...</div>
      </div>
    );
  }

  if (!d.orgProfile) {
    return (
      <div className="min-h-screen bg-[var(--color-bg)]">
        <Navbar />
        <CreateOrgPrompt />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[var(--color-bg)]">
      <Navbar />
      <main className="container mx-auto px-4 py-8 pt-24 max-w-6xl">
        <OrgHeroHeader
          orgProfile={d.orgProfile}
          events={d.events}
          upcomingCount={d.upcomingEvents.length}
          memberCount={d.members.length}
        />

        <OrgTabs
          active={activeTab}
          onChange={setActiveTab}
          eventCount={d.events.length}
          pendingRequestCount={d.memberRequests.length}
        />

        <AnimatePresence mode="wait">
          {activeTab === "events" ? (
            <EventsTab
              key="events"
              upcoming={d.upcomingEvents}
              past={d.pastEvents}
              actionLoading={d.actionLoading}
              onPublish={d.handlePublishEvent}
              onCancel={d.handleCancelEvent}
              onDelete={d.handleDeleteEvent}
            />
          ) : (
            <MembersTab
              key="members"
              requests={d.memberRequests}
              members={d.members}
              actionLoading={d.actionLoading}
              onAction={d.handleMemberAction}
              onRemove={d.handleRemoveMember}
            />
          )}
        </AnimatePresence>
      </main>
    </div>
  );
}
