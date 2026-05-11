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
        style={{ background: 'var(--color-surface)', border: '1px solid var(--color-border)', borderRadius: 2 }}
        className="p-16 text-center"
      >
        <div
          style={{ background: 'var(--color-surface-soft)', borderRadius: 2 }}
          className="h-20 w-20 flex items-center justify-center mx-auto mb-6"
        >
          <iconRegistry.calendar className="h-10 w-10 text-[var(--color-accent)]" />
        </div>
        <h3 className="text-xl font-bold text-white mb-2">No events yet</h3>
        <p className="text-[#8a8fa8] mb-6">Create your first event to get started</p>
        <Button
          onClick={() => { showNavProgress(); router.push("/dashboard/events/create"); }}
          style={{ background: '#1a8cff', borderRadius: 2 }}
          className="font-bold px-8 text-white"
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
            <Badge
              variant="outline"
              style={{ border: '1px solid rgba(26,140,255,0.5)', color: '#1a8cff', borderRadius: 2 }}
            >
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
            <h3 className="text-lg font-semibold text-[#8a8fa8]">Past Events</h3>
            <Badge
              variant="outline"
              style={{ border: '1px solid var(--color-border)', color: '#8a8fa8', borderRadius: 2 }}
            >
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
