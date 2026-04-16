"use client";

// Hero banner: title, organizer, and — for the organizer viewing their own
// draft — a Publish button. Pure presentational; all state lives in page.tsx.

import { Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import type { EventDetail } from "./types";

type Props = {
  event: EventDetail;
  isOrganizerViewingDraft: boolean;
  publishLoading: boolean;
  onPublish: () => void;
  onOrganizerClick: (organizerId: string) => void;
};

const eventEmoji = (type: string): string => {
  const map: Record<string, string> = { PUBLIC: "🌐", PRIVATE: "🔒", general: "📅" };
  return map[type] || map.general;
};

export function EventHero({
  event,
  isOrganizerViewingDraft,
  publishLoading,
  onPublish,
  onOrganizerClick,
}: Props) {
  const hasHeroImage = Boolean(event.imageUrl);

  return (
    <div
      className="relative mb-6 overflow-hidden rounded-3xl border border-white/10 glass-card"
      style={
        hasHeroImage
          ? {
              backgroundImage: `linear-gradient(135deg, rgba(10, 15, 28, 0.85), rgba(10, 15, 28, 0.55)), url("${event.imageUrl}")`,
              backgroundSize: "cover",
              backgroundPosition: "center",
            }
          : undefined
      }
    >
      <div className="p-8 sm:p-12 min-h-[260px] flex flex-col justify-end">
        <div className="w-16 h-16 rounded-2xl flex items-center justify-center text-3xl mb-5 bg-gradient-to-br from-[var(--color-accent)]/30 to-[var(--color-accent-strong)]/30 border border-white/20 text-white backdrop-blur-sm">
          {eventEmoji(event.event_type)}
        </div>

        <h1 className="text-3xl sm:text-5xl font-bold tracking-tight leading-[1.1] mb-3 text-white">
          {event.title}
        </h1>

        <p className="text-sm text-white/80">
          Hosted by{" "}
          {event.organizer_id ? (
            <button
              type="button"
              className="font-semibold text-[var(--color-accent)] hover:text-[var(--color-accent-strong)] transition-colors"
              onClick={() => onOrganizerClick(event.organizer_id!)}
            >
              {event.organizer_name || "Unknown"}
            </button>
          ) : (
            <span className="font-semibold text-white">{event.organizer_name || "Unknown"}</span>
          )}
        </p>

        {isOrganizerViewingDraft && (
          <div className="mt-4 flex items-center gap-3">
            <span className="text-xs font-semibold px-3 py-1 rounded-full bg-yellow-500/10 border border-yellow-500/30 text-yellow-400">
              DRAFT — not visible to others
            </span>
            <Button
              onClick={onPublish}
              disabled={publishLoading}
              className="bg-gradient-to-r from-[var(--color-accent)] to-[var(--color-accent-strong)] hover:opacity-90 text-[var(--color-accent-contrast)] font-bold rounded-full px-6"
            >
              {publishLoading ? <Loader2 className="w-4 h-4 animate-spin" /> : "Publish Event"}
            </Button>
          </div>
        )}
      </div>
    </div>
  );
}
