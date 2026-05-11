"use client";

// Hides the overlay spinner once the URL change has committed. The SHOW
// is handled by the inline boot script in `app/layout.tsx` so it fires
// before any JS chunk loads. Hide-on-pathname-change is enough now that
// /events SSRs initial data — there's no client fetch waterfall to wait
// on, so the spinner duration matches the genuine server-render wait.

import { useEffect, useRef } from "react";
import { usePathname, useSearchParams } from "next/navigation";

export const NAVIGATION_PROGRESS_START_EVENT = "__np_start";

declare global {
  interface Window {
    __npInit?: boolean;
    __npStartedAt?: number | null;
    __npShow?: () => void;
    __npHide?: () => void;
  }
}

export default function NavigationProgress() {
  const pathname = usePathname();
  const search = useSearchParams();
  const firstRender = useRef(true);

  useEffect(() => {
    const onStart = () => window.__npShow?.();
    window.addEventListener(NAVIGATION_PROGRESS_START_EVENT, onStart);
    return () => window.removeEventListener(NAVIGATION_PROGRESS_START_EVENT, onStart);
  }, []);

  useEffect(() => {
    if (typeof window === "undefined") return;
    if (firstRender.current) {
      firstRender.current = false;
      return;
    }
    // Wait for the browser to paint the new page content before hiding
    // the overlay so users never see a flash of the old/blank page.
    requestAnimationFrame(() => {
      requestAnimationFrame(() => {
        window.__npHide?.();
      });
    });
  }, [pathname, search?.toString()]);

  return null;
}
