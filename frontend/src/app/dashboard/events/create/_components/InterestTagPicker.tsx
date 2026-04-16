"use client";

import { Tag, Plus } from "lucide-react";
import { motion } from "framer-motion";

const EMOJI_MAP: Record<string, string> = {
  technology: "💻",
  sports: "⚽",
  music: "🎵",
  art: "🎨",
  science: "🔬",
  business: "💼",
  health: "💪",
  travel: "✈️",
  food: "🍕",
  gaming: "🎮",
  education: "📚",
  fashion: "👗",
  photography: "📷",
  movies: "🎬",
  books: "📖",
  fitness: "🏋️",
  design: "✨",
  marketing: "📈",
  finance: "💰",
  environment: "🌱",
};

type Props = {
  interests: { id: string; name: string }[];
  tags: string[];
  onAdd: (name: string) => void;
};

export function InterestTagPicker({ interests, tags, onAdd }: Props) {
  const available = interests.filter((i) => !tags.includes(i.name));
  if (available.length === 0) return null;

  return (
    <div className="pt-4">
      <div className="flex items-center gap-2 mb-4">
        <div className="h-8 w-8 rounded-lg bg-gradient-to-br from-[var(--color-accent)]/20 to-[var(--color-accent-strong)]/20 flex items-center justify-center">
          <Tag className="w-4 h-4 text-[var(--color-accent)]" />
        </div>
        <div>
          <p className="text-sm font-semibold text-white">Popular Categories</p>
          <p className="text-xs text-white/50">Click to add relevant tags</p>
        </div>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-3">
        {available.map((interest) => {
          const emoji = EMOJI_MAP[interest.name.toLowerCase()] || "⭐";
          return (
            <motion.button
              key={interest.id}
              type="button"
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              className="group flex items-center gap-3 p-3 rounded-xl bg-white/5 border border-white/10 hover:border-[var(--color-accent)]/50 hover:bg-[var(--color-accent)]/10 transition-all text-left"
              onClick={() => onAdd(interest.name)}
            >
              <span className="text-xl group-hover:scale-110 transition-transform">{emoji}</span>
              <span className="text-sm text-white/80 font-medium truncate">{interest.name}</span>
              <Plus className="w-4 h-4 text-[var(--color-accent)] opacity-0 group-hover:opacity-100 transition-opacity ml-auto shrink-0" />
            </motion.button>
          );
        })}
      </div>
    </div>
  );
}
