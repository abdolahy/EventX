"use client";

// Top of the /profile screen: avatar (clickable to upload) + page title.

import type { RefObject } from "react";
import { useProgressRouter } from "@/hooks/useProgressRouter";
import { iconRegistry } from "@/design-system/icons/iconRegistry";
import { motion } from "framer-motion";
import { Button } from "@/components/ui/button";
import { hasCustomAvatar, getImageUrl } from "@/lib/api";

type Props = {
  avatarUrl: string | null;
  uploading: boolean;
  fileInputRef: RefObject<HTMLInputElement | null>;
  onAvatarUpload: (event: React.ChangeEvent<HTMLInputElement>) => void;
};

export function ProfileHero({ avatarUrl, uploading, fileInputRef, onAvatarUpload }: Props) {
  const router = useProgressRouter();

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="mb-8"
    >
      <Button
        size="sm"
        onClick={() => router.back()}
        style={{ border: '1px solid rgba(255,255,255,0.15)', borderRadius: 2, background: 'transparent', color: '#8a8fa8' }}
        className="mb-6 px-4"
      >
        <iconRegistry.arrowLeft className="w-4 h-4 mr-2" /> Back
      </Button>

      <div className="flex items-start gap-4">
        <div className="flex flex-col items-center gap-2">
          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            disabled={uploading}
            style={{ background: '#1a8cff', borderRadius: 2 }}
            className="group relative h-20 w-20 flex items-center justify-center shadow-lg shadow-[var(--color-accent)]/20 overflow-hidden focus:outline-none focus:ring-2 focus:ring-[var(--color-accent)]"
            aria-label="Change profile picture"
          >
            {hasCustomAvatar(avatarUrl) ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={getImageUrl(avatarUrl) ?? undefined} alt="avatar" className="h-full w-full object-cover" />
            ) : (
              <iconRegistry.user className="h-10 w-10 text-[var(--color-accent-contrast)]" />
            )}
            <div className="absolute inset-0 bg-black/50 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
              {uploading ? (
                <iconRegistry.loader className="h-6 w-6 text-white animate-spin" />
              ) : (
                <iconRegistry.upload className="h-6 w-6 text-white" />
              )}
            </div>
          </button>
          <Button
            type="button"
            size="sm"
            onClick={() => fileInputRef.current?.click()}
            disabled={uploading}
            style={{ border: '1px solid rgba(255,255,255,0.15)', borderRadius: 2, background: 'transparent', color: '#8a8fa8' }}
            className="text-xs"
          >
            {uploading ? (
              <>
                <iconRegistry.loader className="w-3 h-3 mr-1 animate-spin" />
                Uploading...
              </>
            ) : (
              <>
                <iconRegistry.upload className="w-3 h-3 mr-1" />
                Change Photo
              </>
            )}
          </Button>
          <input
            ref={fileInputRef}
            type="file"
            accept="image/jpeg,image/png,image/webp,image/gif"
            className="hidden"
            onChange={onAvatarUpload}
          />
        </div>
        <div>
          <h1 className="text-3xl font-bold text-white">My Profile</h1>
          <p className="text-[#8a8fa8] mt-1">Manage your account details and public information</p>
        </div>
      </div>
    </motion.div>
  );
}
