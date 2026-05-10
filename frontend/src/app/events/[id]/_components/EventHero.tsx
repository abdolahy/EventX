"use client";

import { iconRegistry } from "@/design-system/icons/iconRegistry";
import { Button } from "@/components/ui/button";
import type { EventDetail } from "./types";

type Props = {
  event: EventDetail;
  isOrganizerViewingDraft: boolean;
  publishLoading: boolean;
  onPublish: () => void;
  onOrganizerClick: (organizerUsername: string) => void;
};

const TYPE_LABEL: Record<string, string> = { PUBLIC: "Public", PRIVATE: "Private" };

const tagBackgrounds: Record<string, string> = {
  coding: "https://images.unsplash.com/photo-1517694712202-14dd9538aa97?w=1200&q=80",
  programming: "https://images.unsplash.com/photo-1461749280684-dccba630e2f6?w=1200&q=80",
  tech: "https://images.unsplash.com/photo-1518770660439-4636190af475?w=1200&q=80",
  technology: "https://images.unsplash.com/photo-1518770660439-4636190af475?w=1200&q=80",
  music: "https://images.unsplash.com/photo-1511379938547-c1f69419868d?w=1200&q=80",
  concert: "https://images.unsplash.com/photo-1459749411175-04bf5292ceea?w=1200&q=80",
  sports: "https://images.unsplash.com/photo-1461896836934-33fe5ee597b3?w=1200&q=80",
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
  ai: "https://images.unsplash.com/photo-1677442136019-21780ecad995?w=1200&q=80",
  data: "https://images.unsplash.com/photo-1551288049-bebda4e38f71?w=1200&q=80",
  science: "https://images.unsplash.com/photo-1507413245164-6160d8298b31?w=1200&q=80",
  research: "https://images.unsplash.com/photo-1532094349884-543bc11b234d?w=1200&q=80",
};

function getBackgroundImage(event: EventDetail): string | null {
  if (event.imageUrl) return event.imageUrl;
  if (event.tags?.length) {
    const first = event.tags[0].toLowerCase();
    if (tagBackgrounds[first]) return tagBackgrounds[first];
    for (const [tag, img] of Object.entries(tagBackgrounds)) {
      if (first.includes(tag) || tag.includes(first)) return img;
    }
  }
  return null;
}
export { getBackgroundImage };

export function EventHero({ event, isOrganizerViewingDraft, publishLoading, onPublish, onOrganizerClick }: Props) {
  const bg = getBackgroundImage(event);

  return (
    <div className="relative mb-6 overflow-hidden border border-[var(--color-border)] bg-[var(--color-surface)]">
      {/* Background image with dark overlay */}
      {bg && (
        <>
          <div
            className="absolute inset-0 bg-cover bg-center"
            style={{ backgroundImage: `url("${bg}")`, opacity: 0.12 }}
          />
          <div className="absolute inset-0 bg-gradient-to-t from-[var(--color-surface)] via-[var(--color-surface)]/80 to-[var(--color-surface)]/60" />
        </>
      )}

      <div className="relative z-10 p-8 sm:p-10 min-h-[220px] flex flex-col justify-end">
        {/* Type badge */}
        <div className="flex items-center gap-3 mb-4">
          <span
            className="text-[9px] font-bold uppercase tracking-[0.3em] px-3 py-1 border"
            style={{ borderColor: "rgba(201,153,58,0.4)", color: "#c9993a", background: "rgba(201,153,58,0.08)" }}
          >
            {TYPE_LABEL[event.event_type] ?? event.event_type}
          </span>
          {isOrganizerViewingDraft && (
            <span className="text-[9px] font-bold uppercase tracking-[0.3em] px-3 py-1 border border-yellow-500/30 text-yellow-400 bg-yellow-500/8">
              Draft
            </span>
          )}
        </div>

        {/* Title */}
        <h1
          className="text-3xl sm:text-5xl font-bold tracking-tight leading-[1.05] mb-4 text-[var(--color-text)]"
          style={{ fontFamily: "var(--font-page), sans-serif" }}
        >
          {event.title}
        </h1>

        {/* Organizer */}
        <p className="text-sm text-[var(--color-text-muted)]">
          Hosted by{" "}
          {event.organizer_username ? (
            <button
              type="button"
              className="font-semibold text-[var(--color-accent)] hover:underline transition-colors"
              onClick={() => onOrganizerClick(event.organizer_username!)}
            >
              {event.organizer_name || "Unknown"}
            </button>
          ) : (
            <span className="font-semibold text-[var(--color-text)]">{event.organizer_name || "Unknown"}</span>
          )}
        </p>

        {isOrganizerViewingDraft && (
          <div className="mt-5 flex items-center gap-3">
            <Button onClick={onPublish} disabled={publishLoading} size="sm">
              {publishLoading ? <iconRegistry.loader className="w-4 h-4 animate-spin" /> : "Publish Event"}
            </Button>
          </div>
        )}
      </div>
    </div>
  );
}
