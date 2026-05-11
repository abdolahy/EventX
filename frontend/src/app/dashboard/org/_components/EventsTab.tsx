"use client";

// "Events" tab body: upcoming + past sections, or an empty state
// prompting the org to create their first event.

import { useRouter } from "next/navigation";
import { motion } from "framer-motion";
import { showNavProgress } from "@/lib/showNavProgress";
import { iconRegistry } from "@/design-system/icons/iconRegistry";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { OrgEventCard, type OrgEvent } from "./OrgEventCard";

type Props = {
  upcoming: OrgEvent[];
  past: OrgEvent[];
  actionLoading: string | null;
  onPublish: (id: string) => void;
  onCancel: (id: string, title: string) => void;
  onDelete: (id: string) => void;
};

export function EventsTab({ upcoming, past, actionLoading, onPublish, onCancel, onDelete }: Props) {
  const router = useRouter();

  if (upcoming.length === 0 && past.length === 0) {
    return (
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        exit={{ opacity: 0, y: -10 }}
        className="rounded-3xl glass-card p-16 text-center"
      >
        <div className="h-20 w-20 rounded-full bg-gradient-to-br from-[var(--color-accent)]/20 to-[var(--color-accent-strong)]/20 flex items-center justify-center mx-auto mb-6">
          <iconRegistry.calendar className="h-10 w-10 text-[var(--color-accent)]" />
        </div>
        <h3 className="text-xl font-bold text-white mb-2">No events yet</h3>
        <p className="text-white/60 mb-6">Create your first event to get started</p>
        <Button
          onClick={() => { showNavProgress(); router.push("/dashboard/events/create"); }}
          className="bg-gradient-to-r from-[var(--color-accent)] to-[var(--color-accent-strong)] hover:opacity-90 text-[var(--color-accent-contrast)] font-bold rounded-full px-8"
        >
          <iconRegistry.plusCircle className="w-4 h-4 mr-2" />
          Create Event
        </Button>
      </motion.div>
    );
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -10 }}
      className="space-y-8"
    >
      {upcoming.length > 0 && (
        <section>
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-lg font-semibold text-white">Upcoming Events</h3>
            <Badge variant="outline" className="border-[var(--color-accent)]/50 text-[var(--color-accent)]">
              {upcoming.length} events
            </Badge>
          </div>
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            {upcoming.map((event, i) => (
              <OrgEventCard
                key={event.id}
                event={event}
                index={i}
                actionLoading={actionLoading}
                variant="upcoming"
                onPublish={onPublish}
                onCancel={onCancel}
                onDelete={onDelete}
              />
            ))}
          </div>
        </section>
      )}

      {past.length > 0 && (
        <section>
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-lg font-semibold text-white/60">Past Events</h3>
            <Badge variant="outline" className="border-white/20 text-white/60">
              {past.length} events
            </Badge>
          </div>
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            {past.map((event, i) => (
              <OrgEventCard
                key={event.id}
                event={event}
                index={i}
                actionLoading={actionLoading}
                variant="past"
                onPublish={onPublish}
                onCancel={onCancel}
                onDelete={onDelete}
              />
            ))}
          </div>
        </section>
      )}
    </motion.div>
  );
}
