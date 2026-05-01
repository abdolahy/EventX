"use client";

import { useEffect, useState } from "react";
import { usePathname } from "next/navigation";
import { useAuth } from "@/contexts/AuthContext";
import { iconRegistry } from "@/design-system/icons/iconRegistry";
import { cn } from "@/lib/utils";

export default function FloatingChat() {
  const { user } = useAuth();
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const [maximized, setMaximized] = useState(false);

  // Hide on the dedicated /messages route (no point doubling up).
  const isOnMessages = pathname?.startsWith("/messages");

  useEffect(() => {
    if (!isOnMessages) return;
    setOpen(false);
  }, [isOnMessages]);

  if (!user || isOnMessages) return null;

  return (
    <>
      <button
        type="button"
        aria-label={open ? "Close chat" : "Open chat"}
        onClick={() => setOpen((v) => !v)}
        className={cn(
          "fixed z-[9000] bottom-4 right-4 h-14 w-14 rounded-full shadow-lg flex items-center justify-center transition-transform",
          "bg-gradient-to-br from-[var(--color-accent)] to-[var(--color-accent-strong)] text-[var(--color-accent-contrast)]",
          "hover:scale-105 active:scale-95",
          open && "rotate-90"
        )}
      >
        {open ? (
          <iconRegistry.x className="h-6 w-6" />
        ) : (
          <iconRegistry.message className="h-6 w-6" />
        )}
      </button>

      {open && (
        <div
          className={cn(
            "fixed z-[8999] rounded-2xl overflow-hidden shadow-2xl border border-white/10 bg-[var(--color-bg)] flex flex-col",
            maximized
              ? "inset-4"
              : "bottom-20 right-4 w-[min(380px,calc(100vw-2rem))] h-[min(560px,calc(100vh-6rem))]"
          )}
        >
          <div className="flex items-center justify-between gap-2 px-3 py-2 border-b border-white/10 bg-[var(--color-surface)]">
            <div className="flex items-center gap-2 text-white">
              <iconRegistry.message className="h-4 w-4 text-[var(--color-accent)]" />
              <span className="text-sm font-semibold">Messages</span>
            </div>
            <div className="flex items-center gap-1">
                            <a
                href="/messages"
                aria-label="Open full messages page"
                className="p-1.5 rounded-md text-white/70 hover:text-white hover:bg-white/10"
              >
                <iconRegistry.message className="h-4 w-4" />
              </a>
              <button
                type="button"
                aria-label="Close chat"
                onClick={() => setOpen(false)}
                className="p-1.5 rounded-md text-white/70 hover:text-white hover:bg-white/10"
              >
                <iconRegistry.x className="h-4 w-4" />
              </button>
            </div>
          </div>
          <iframe
            src="/messages?embed=1"
            title="Messages"
            className="flex-1 w-full bg-[var(--color-bg)]"
            style={{ border: 0 }}
          />
        </div>
      )}
    </>
  );
}
