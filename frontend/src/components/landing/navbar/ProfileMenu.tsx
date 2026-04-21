"use client";

// Avatar button + profile dropdown (My Profile / Logout). Used on the
// desktop breakpoint of the logged-in navbar.

import Link from "next/link";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { useRef } from "react";
import { iconRegistry } from "@/design-system/icons/iconRegistry";
import type { BackendUser } from "@/lib/api";
import { useOutsideClick } from "@/hooks/useOutsideClick";

type Props = {
  user: BackendUser | null;
  open: boolean;
  onToggle: () => void;
  onClose: () => void;
  onSignOut: () => void;
};

export function ProfileMenu({ user, open, onToggle, onClose, onSignOut }: Props) {
  const router = useRouter();
  const ref = useRef<HTMLDivElement>(null);
  useOutsideClick(ref, onClose, open);

  return (
    <div ref={ref} className="relative">
      <button
        onClick={onToggle}
        className="flex items-center gap-2 px-3 py-1.5 rounded-full border border-[var(--color-border)] text-[var(--color-text)] hover:bg-[var(--color-surface-soft)] transition-colors text-sm font-medium"
      >
        <div className="h-6 w-6 rounded-full bg-gradient-to-br from-[var(--color-accent)] to-[var(--color-accent-strong)] flex items-center justify-center text-xs font-bold text-[var(--color-accent-contrast)]">
          {user?.avatarUrl ? (
            <Image
              src={user.avatarUrl}
              alt="Profile avatar"
              width={24}
              height={24}
              unoptimized
              className="h-full w-full rounded-full object-cover"
            />
          ) : (
            <span>{user?.firstName?.[0]?.toUpperCase() || "U"}</span>
          )}
        </div>
        <span className="hidden sm:inline">{user?.firstName || "User"}</span>
        <iconRegistry.chevronDown className="h-4 w-4 text-[var(--color-text-muted)]" />
      </button>

      {open && (
        <div className="absolute right-0 mt-2 w-48 surface rounded-2xl shadow-lg overflow-hidden">
          <Link
            href="/profile"
            className="flex items-center gap-3 px-4 py-3 text-[var(--color-text-muted)] hover:text-[var(--color-text)] hover:bg-[var(--color-surface-soft)] transition-colors"
            onClick={onClose}
            prefetch={true}
          >
            <iconRegistry.user className="h-4 w-4" />
            <span className="text-sm">My Profile</span>
          </Link>
          <button
            onClick={() => {
              onClose();
              onSignOut();
              router.push("/");
            }}
            className="w-full flex items-center gap-3 px-4 py-3 text-[var(--color-danger)] hover:bg-[var(--color-surface-soft)] transition-colors border-t border-[var(--color-border)] text-sm"
          >
            <iconRegistry.logout className="h-4 w-4" />
            <span>Logout</span>
          </button>
        </div>
      )}
    </div>
  );
}
