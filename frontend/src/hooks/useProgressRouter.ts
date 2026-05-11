"use client";

import { useRouter } from "next/navigation";
import { useMemo } from "react";
import { NAVIGATION_PROGRESS_START_EVENT } from "@/components/NavigationProgress";

export function useProgressRouter() {
  const router = useRouter();

  return useMemo(
    () => ({
      ...router,
      push(href: string, options?: Parameters<typeof router.push>[1]) {
        window.dispatchEvent(new Event(NAVIGATION_PROGRESS_START_EVENT));
        router.push(href, options);
      },
      replace(href: string, options?: Parameters<typeof router.replace>[1]) {
        window.dispatchEvent(new Event(NAVIGATION_PROGRESS_START_EVENT));
        router.replace(href, options);
      },
      back() {
        window.dispatchEvent(new Event(NAVIGATION_PROGRESS_START_EVENT));
        router.back();
      },
      forward() {
        window.dispatchEvent(new Event(NAVIGATION_PROGRESS_START_EVENT));
        router.forward();
      },
    }),
    [router],
  );
}
