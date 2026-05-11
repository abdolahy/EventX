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
            Capacity <span className="text-[#8a8fa8]">(Optional)</span>
          </Label>
          <Input
            id="capacity"
            type="number"
            min={1}
            placeholder="Leave empty for unlimited"
            {...register("capacity")}
            className="text-white placeholder:text-[#8a8fa8] h-12 focus:border-[var(--color-accent)] focus:ring-[var(--color-accent)]/20"
            style={{ background: 'var(--color-surface-soft)', border: '1px solid var(--color-border)', borderRadius: 2 }}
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
              className="text-white placeholder:text-[#8a8fa8] h-12 focus:border-[var(--color-accent)] focus:ring-[var(--color-accent)]/20"
              style={{ background: 'var(--color-surface-soft)', border: '1px solid var(--color-border)', borderRadius: 2 }}
            />
            <Button
              type="button"
              onClick={onAddTag}
              style={{ border: '1px solid rgba(255,255,255,0.15)', borderRadius: 2, background: 'transparent', color: '#8a8fa8' }}
              className="h-12 px-4"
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
              style={{ background: 'rgba(26,140,255,0.2)', color: '#1a8cff', border: '1px solid rgba(26,140,255,0.3)', borderRadius: 2, cursor: 'pointer' }}
              className="px-3 py-1 hover:bg-[var(--color-accent)]/30"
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
