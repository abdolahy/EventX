// 4px-based spacing scale (the keys are rem multiples of 0.25).
// Mirrors Tailwind's default spacing so DS values stay in lockstep
// with utility classes like `p-4` or `gap-2`.

export const dsSpacing = {
  0: "0rem",
  1: "0.25rem",
  2: "0.5rem",
  3: "0.75rem",
  4: "1rem",
  5: "1.25rem",
  6: "1.5rem",
  8: "2rem",
  10: "2.5rem",
  12: "3rem",
  16: "4rem",
} as const;

export type DSSpacingScale = keyof typeof dsSpacing;
