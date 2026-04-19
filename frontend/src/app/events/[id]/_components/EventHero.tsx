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
  onOrganizerClick: (organizerUsername: string) => void;
};

const eventEmoji = (type: string): string => {
  const map: Record<string, string> = { PUBLIC: "🌐", PRIVATE: "🔒", general: "📅" };
  return map[type] || map.general;
};

// Tag-based background images - subtle professional images matching site palette
const tagBackgrounds: Record<string, string> = {
  coding: "https://images.unsplash.com/photo-1517694712202-14dd9538aa97?w=1200&q=80",
  programming: "https://images.unsplash.com/photo-1461749280684-dccba630e2f6?w=1200&q=80",
  tech: "https://images.unsplash.com/photo-1518770660439-4636190af475?w=1200&q=80",
  technology: "https://images.unsplash.com/photo-1518770660439-4636190af475?w=1200&q=80",
  music: "https://images.unsplash.com/photo-1511379938547-c1f69419868d?w=1200&q=80",
  concert: "https://images.unsplash.com/photo-1459749411175-04bf5292ceea?w=1200&q=80",
  sports: "https://images.unsplash.com/photo-1461896836934- voices-3e67e9c?w=1200&q=80",
  fitness: "https://images.unsplash.com/photo-1517836357463-d25dfeac3438?w=1200&q=80",
  art: "https://images.unsplash.com/photo-1460661419201-fd4cecdf8a8b?w=1200&q=80",
  design: "https://images.unsplash.com/photo-1561070791-2526d30994b5?w=1200&q=80",
  gaming: "https://images.unsplash.com/photo-1542751371-adc38448a05e?w=1200&q=80",
  business: "https://images.unsplash.com/photo-1486406146926-c627a92ad1ab?w=1200&q=80",
  networking: "https://images.unsplash.com/photo-1556761175-5973dc0f32e7?w=1200&q=80",
  food: "https://images.unsplash.com/photo-1414235077428-338989a2e8c0?w=1200&q=80",
  party: "https://images.unsplash.com/photo-1492684223066-81342ee5ff30?w=1200&q=80",
  education: "https://images.unsplash.com/photo-1524178232363-1fb2b075b655?w=1200&q=80",
  workshop: "https://images.unsplash.com/photo-1517245386807-bb43f82c33c4?w=1200&q=80",
  meetup: "https://images.unsplash.com/photo-1515187029135-18ee286d815b?w=1200&q=80",
  social: "https://images.unsplash.com/photo-1523580494863-6f3031224c94?w=1200&q=80",
  outdoor: "https://images.unsplash.com/photo-1501555088652-021faa106b9b?w=1200&q=80",
  travel: "https://images.unsplash.com/photo-1469854523086-cc02fe5d8800?w=1200&q=80",
  photography: "https://images.unsplash.com/photo-1452587925148-ce544e77e70d?w=1200&q=80",
  film: "https://images.unsplash.com/photo-1489599849927-2ee91cede3ba?w=1200&q=80",
  fashion: "https://images.unsplash.com/photo-1445205170230-053b83016050?w=1200&q=80",
  health: "https://images.unsplash.com/photo-1505576399279-565b52d4ac71?w=1200&q=80",
  wellness: "https://images.unsplash.com/photo-1544367567-0f2fcb009e0b?w=1200&q=80",
  startup: "https://images.unsplash.com/photo-1559136555-9303baea8ebd?w=1200&q=80",
  crypto: "https://images.unsplash.com/photo-1518546305927-5a555bb7020d?w=1200&q=80",
  blockchain: "https://images.unsplash.com/photo-1639762681485-074b7f938ba0?w=1200&q=80",
  ai: "https://images.unsplash.com/photo-1677442136019-21780ecad995?w=1200&q=80",
 人工智能: "https://images.unsplash.com/photo-1677442136019-21780ecad995?w=1200&q=80",
 机器学习: "https://images.unsplash.com/photo-1555949963-aa79dcee981c?w=1200&q=80",
  data: "https://images.unsplash.com/photo-1551288049-bebda4e38f71?w=1200&q=80",
  science: "https://images.unsplash.com/photo-1507413245164-6160d8298b31?w=1200&q=80",
  research: "https://images.unsplash.com/photo-1532094349884-543bc11b234d?w=1200&q=80",
};

function getBackgroundImage(event: EventDetail): string | null {
  // Priority 1: Event's own image
  if (event.imageUrl) return event.imageUrl;

  // Priority 2: First tag-based background
  if (event.tags && event.tags.length > 0) {
    const firstTag = event.tags[0].toLowerCase();
    const tagImage = tagBackgrounds[firstTag];
    if (tagImage) return tagImage;

    // Try partial match
    for (const [tag, image] of Object.entries(tagBackgrounds)) {
      if (firstTag.includes(tag) || tag.includes(firstTag)) {
        return image;
      }
    }
  }

  return null;
}

export function EventHero({
  event,
  isOrganizerViewingDraft,
  publishLoading,
  onPublish,
  onOrganizerClick,
}: Props) {
  const backgroundImage = getBackgroundImage(event);
  const hasHeroImage = Boolean(backgroundImage);

  return (
    <div
      className="relative mb-6 overflow-hidden rounded-3xl border border-white/10 glass-card"
      style={
        hasHeroImage
          ? {
              backgroundImage: `linear-gradient(135deg, rgba(10, 15, 28, 0.85), rgba(10, 15, 28, 0.55)), url("${backgroundImage}")`,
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
          {event.organizer_username ? (
            <button
              type="button"
              className="font-semibold text-[var(--color-accent)] hover:text-[var(--color-accent-strong)] transition-colors"
              onClick={() => onOrganizerClick(event.organizer_username!)}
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
