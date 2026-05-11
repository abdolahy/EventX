// Tiny helper so components using `router.push()` / `router.replace()`
// can trigger the global navigation spinner before the transition starts.
//
// Usage:
//   import { showNavProgress } from "@/lib/showNavProgress";
//   showNavProgress();
//   router.push("/some-route");

declare global {
  interface Window {
    __npShow?: () => void;
  }
}

export function showNavProgress() {
  if (typeof window !== "undefined") {
    window.__npShow?.();
  }
}
