"use client";

// Pass-through wrapper for useRouter — kept so imports don't break.

import { useRouter } from "next/navigation";
import { useMemo } from "react";

export function useProgressRouter() {
  const router = useRouter();

  return useMemo(
    () => ({
      ...router,
      push(href: string, options?: Parameters<typeof router.push>[1]) {
        router.push(href, options);
      },
      replace(href: string, options?: Parameters<typeof router.replace>[1]) {
        router.replace(href, options);
      },
    }),
    [router],
  );
}
