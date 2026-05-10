"use client";

// "Capacity & Tags" section. Tag handling is local UI state in the
// parent because we also inject the interest picker in the same block.

import { iconRegistry } from "@/design-system/icons/iconRegistry";
import type { UseFormRegister } from "react-hook-form";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import type { EventFormValues } from "../_schema";
import { InterestTagPicker } from "./InterestTagPicker";

type Props = {
  register: UseFormRegister<EventFormValues>;
  tags: string[];
  tagInput: string;
  setTagInput: (v: string) => void;
  onAddTag: () => void;
  onRemoveTag: (tag: string) => void;
  interests: { id: string; name: string }[];
  onAddInterestTag: (name: string) => void;
};

export function EventCapacityTagsSection({
  register,
  tags,
  tagInput,
  setTagInput,
  onAddTag,
  onRemoveTag,
  interests,
  onAddInterestTag,
}: Props) {
  return (
    <section className="space-y-4">
      <div className="flex items-center gap-2 text-[var(--color-accent)] mb-2">
        <iconRegistry.users className="w-5 h-5" />
        <span className="text-sm font-semibold uppercase tracking-wide">Capacity & Tags</span>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="space-y-2">
          <Label htmlFor="capacity" className="text-white/80">
            Capacity <span className="text-[var(--color-text-muted)]/60">(Optional)</span>
          </Label>
          <Input
            id="capacity"
            type="number"
            min={1}
            placeholder="Leave empty for unlimited"
            {...register("capacity")}
            className="bg-white/5 border-white/10 text-white placeholder:text-white/30 rounded-xl h-12 focus:border-[var(--color-accent)] focus:ring-[var(--color-accent)]/20"
          />
        </div>

        <div className="space-y-2">
          <Label htmlFor="tagInput" className="text-white/80">
            Tags
          </Label>
          <div className="flex gap-2">
            <Input
              id="tagInput"
              placeholder="Add a tag..."
              value={tagInput}
              onChange={(e) => setTagInput(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter") {
                  e.preventDefault();
                  onAddTag();
                }
              }}
              className="bg-white/5 border-white/10 text-white placeholder:text-white/30 rounded-xl h-12 focus:border-[var(--color-accent)] focus:ring-[var(--color-accent)]/20"
            />
            <Button
              type="button"
              variant="outline"
              onClick={onAddTag}
              className="border-white/20 text-white hover:bg-white/10 rounded-xl h-12 px-4"
            >
              <iconRegistry.plus className="w-4 h-4" />
            </Button>
          </div>
        </div>
      </div>

      {tags.length > 0 && (
        <div className="flex flex-wrap gap-2">
          {tags.map((tag) => (
            <Badge
              key={tag}
              className="bg-[var(--color-accent)]/20 text-[var(--color-accent)] border-[var(--color-accent)]/30 hover:bg-[var(--color-accent)]/30 cursor-pointer px-3 py-1"
              onClick={() => onRemoveTag(tag)}
            >
              {tag} <iconRegistry.x className="w-3 h-3 ml-1 inline" />
            </Badge>
          ))}
        </div>
      )}

      <InterestTagPicker interests={interests} tags={tags} onAdd={onAddInterestTag} />
    </section>
  );
}
