// `cn` — conditional className merger used throughout the UI.
//
// Combines clsx's conditional logic (`cn("foo", cond && "bar")`) with
// tailwind-merge's conflict resolution (`"px-2 px-4"` collapses to
// `"px-4"`). This is the tiny helper that shadcn components expect.

import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}
