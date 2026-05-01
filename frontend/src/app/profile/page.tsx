"use client";

// Signed-in user's own profile page.
//
// Editable: first/last name, privacy, avatar.
// Read-only: username, email, account type, recent events/bookings.
// Organization accounts belong on /dashboard/org — route guard handled elsewhere.

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { iconRegistry } from "@/design-system/icons/iconRegistry";
import { Navbar, Footer } from "@/components/landing";
import { ProfileHero } from "./_components/ProfileHero";
import { ProfileForm } from "./_components/ProfileForm";
import { AccountInfoCard } from "./_components/AccountInfoCard";
import { ChangePasswordCard } from "./_components/ChangePasswordCard";
import { UserEventsCard } from "./_components/UserEventsCard";
import { useProfile } from "./_hooks/useProfile";

export default function ProfilePage() {
  const router = useRouter();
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
            <p className="text-white/60">Loading profile...</p>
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
        <div className="container mx-auto max-w-3xl">
          <ProfileHero
            avatarUrl={p.avatarUrl}
            uploading={p.uploading}
            fileInputRef={p.fileInputRef}
            onAvatarUpload={p.handleAvatarUpload}
          />

          <ProfileForm
            firstName={p.firstName}
            setFirstName={p.setFirstName}
            lastName={p.lastName}
            setLastName={p.setLastName}
            username={p.username}
            email={p.email}
            isPrivate={p.isPrivate}
            setIsPrivate={p.setIsPrivate}
            saving={p.saving}
            onSave={() => void p.handleSave()}
          />

          <AccountInfoCard
            createdAt={p.user?.createdAt}
            role={p.user?.role}
            isOrganizer={p.user?.isOrganizer}
          />

          <ChangePasswordCard />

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
