"use client";

// React-side hide controller. The SHOW is handled by an inline boot
// script in `app/layout.tsx` so the spinner appears before any JS
// chunk loads (no hydration delay). This component just hides it once
// the new route is on screen and the fetches that started before/at
// URL change have settled.

import { useEffect, useRef } from "react";
import { usePathname, useSearchParams } from "next/navigation";

const MIN_VISIBLE_MS = 200;
// Long enough for the new page to mount, run useEffects, and start its
// initial data fetches so we can track and wait on them. Without this
// grace, the spinner hides before the fetch even begins → user sees a
// blank page during data load.
const SETTLE_GRACE_MS = 400;

declare global {
  interface Window {
    __npInit?: boolean;
    __npPending?: Set<number>;
    __npSeq?: number;
    __npListeners?: Array<() => void>;
    __npStartedAt?: number | null;
    __npShow?: () => void;
    __npHide?: () => void;
  }
}

function waitForIds(ids: number[], cb: () => void) {
  if (typeof window === "undefined") return;
  const stillPending = () => ids.some((id) => window.__npPending!.has(id));
  if (!stillPending()) return cb();
  const onChange = () => {
    if (!stillPending()) {
      const ls = window.__npListeners!;
      const idx = ls.indexOf(onChange);
      if (idx >= 0) ls.splice(idx, 1);
      cb();
    }
  };
  window.__npListeners!.push(onChange);
}

export default function NavigationProgress() {
  const pathname = usePathname();
  const search = useSearchParams();
  const lastHandled = useRef<number | null>(null);

  useEffect(() => {
    if (typeof window === "undefined") return;
    const startedAt = window.__npStartedAt;
    if (!startedAt || lastHandled.current === startedAt) return;
    lastHandled.current = startedAt;

    const watching = Array.from(window.__npPending ?? []);

    const finish = () => {
      const elapsed = Date.now() - startedAt;
      const remaining = Math.max(0, MIN_VISIBLE_MS - elapsed);
      setTimeout(() => {
        if (window.__npStartedAt === startedAt) window.__npHide?.();
      }, remaining);
    };

    waitForIds(watching, () => {
      setTimeout(() => {
        const more = Array.from(window.__npPending ?? []).filter((id) => !watching.includes(id));
        if (more.length === 0) finish();
        else waitForIds(more, finish);
      }, SETTLE_GRACE_MS);
    });
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [pathname, search?.toString()]);

  return null;
}
