"use client";

// Top of the /profile screen: avatar (clickable to upload) + page title.

import type { RefObject } from "react";
import { useRouter } from "next/navigation";
import { ArrowLeft, Loader2, Upload, UserRound } from "lucide-react";
import { motion } from "framer-motion";
import { Button } from "@/components/ui/button";
import { hasCustomAvatar } from "@/lib/api";

type Props = {
  avatarUrl: string | null;
  uploading: boolean;
  fileInputRef: RefObject<HTMLInputElement | null>;
  onAvatarUpload: (event: React.ChangeEvent<HTMLInputElement>) => void;
};

export function ProfileHero({ avatarUrl, uploading, fileInputRef, onAvatarUpload }: Props) {
  const router = useRouter();

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="mb-8"
    >
      <Button
        variant="outline"
        size="sm"
        onClick={() => router.back()}
        className="mb-6 border-white/20 text-white hover:bg-white/10 rounded-full px-4"
      >
        <ArrowLeft className="w-4 h-4 mr-2" /> Back
      </Button>

      <div className="flex items-start gap-4">
        <div className="flex flex-col items-center gap-2">
          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            disabled={uploading}
            className="group relative h-20 w-20 rounded-2xl bg-gradient-to-br from-[var(--color-accent)] to-[var(--color-accent-strong)] flex items-center justify-center shadow-lg shadow-[var(--color-accent)]/20 overflow-hidden focus:outline-none focus:ring-2 focus:ring-[var(--color-accent)]"
            aria-label="Change profile picture"
          >
            {hasCustomAvatar(avatarUrl) ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={avatarUrl ?? undefined} alt="avatar" className="h-full w-full object-cover" />
            ) : (
              <UserRound className="h-10 w-10 text-[var(--color-accent-contrast)]" />
            )}
            <div className="absolute inset-0 bg-black/50 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
              {uploading ? (
                <Loader2 className="h-6 w-6 text-white animate-spin" />
              ) : (
                <Upload className="h-6 w-6 text-white" />
              )}
            </div>
          </button>
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => fileInputRef.current?.click()}
            disabled={uploading}
            className="border-white/20 text-white hover:bg-white/10 text-xs"
          >
            {uploading ? (
              <>
                <Loader2 className="w-3 h-3 mr-1 animate-spin" />
                Uploading...
              </>
            ) : (
              <>
                <Upload className="w-3 h-3 mr-1" />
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
          <p className="text-white/60 mt-1">Manage your account details and public information</p>
        </div>
      </div>
    </motion.div>
  );
}
