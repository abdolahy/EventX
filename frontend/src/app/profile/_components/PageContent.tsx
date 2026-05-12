"use client";

import { useEffect } from "react";
import { useProgressRouter } from "@/hooks/useProgressRouter";
import { iconRegistry } from "@/design-system/icons/iconRegistry";
import { Navbar, Footer } from "@/components/landing";
import { ProfileHero } from "./ProfileHero";
import { ProfileForm } from "./ProfileForm";
import { AccountInfoCard } from "./AccountInfoCard";
import { ChangePasswordCard } from "./ChangePasswordCard";
import { UserEventsCard } from "./UserEventsCard";
import { useProfile } from "../_hooks/useProfile";

export function PageContent() {
  const router = useProgressRouter();
  const p = useProfile();

  useEffect(() => {
    if (!p.loading && !p.user) router.push("/");
  }, [p.loading, p.user, router]);

  if (p.loading || p.profileLoading) {
    return (
      <div className="min-h-screen bg-[var(--color-bg)] flex flex-col">
        <Navbar />
        <main className="flex-1 pt-32 flex items-center justify-center">
          <div className="flex flex-col items-center gap-4">
            <iconRegistry.loader className="w-10 h-10 text-[var(--color-accent)] animate-spin" />
            <p className="text-[var(--color-text-muted)]">Loading profile...</p>
          </div>
        </main>
        <Footer />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[var(--color-bg)] flex flex-col">
      <Navbar />
      <main className="flex-1 pt-24 pb-16 px-4">
        <div className="container mx-auto max-w-5xl space-y-6">

          {/* Avatar + title hero */}
          <ProfileHero
            avatarUrl={p.avatarUrl}
            uploading={p.uploading}
            fileInputRef={p.fileInputRef}
            onAvatarUpload={p.handleAvatarUpload}
          />

          {/* Two-column: form (left) + sidebar (right) */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-start">
            {/* Left: main form */}
            <div className="lg:col-span-2">
              <ProfileForm
                firstName={p.firstName}
                setFirstName={p.setFirstName}
                lastName={p.lastName}
                setLastName={p.setLastName}
                username={p.username}
                email={p.email}
                saving={p.saving}
                onSave={() => void p.handleSave()}
              />
            </div>

            {/* Right sidebar: account info + password */}
            <div className="space-y-6">
              <AccountInfoCard
                createdAt={p.user?.createdAt}
                role={p.user?.role}
                isOrganizer={p.user?.isOrganizer}
              />
              <ChangePasswordCard />
            </div>
          </div>

          {/* Events/bookings full width */}
          {p.user?.isOrganizer ? (
            <UserEventsCard variant="organizer" loading={p.eventsLoading} events={p.hostedEvents} />
          ) : (
            <UserEventsCard variant="attendee" loading={p.eventsLoading} bookings={p.attendedEvents} />
          )}
        </div>
      </main>
      <Footer />
    </div>
  );
}
