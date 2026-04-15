// Semantic colour tokens for both themes. Values are HSL triplets so
// Tailwind's `hsl(var(--color-x))` pattern can plug them straight into
// CSS variables. Add new entries to BOTH theme objects so we never
// leak a "missing variable" glitch when the user toggles themes.

export const dsColors = {
  light: {
    background: "30 25% 98%",
    foreground: "0 0% 9%",
    card: "0 0% 100%",
    cardForeground: "0 0% 9%",
    primary: "0 0% 9%",
    primaryForeground: "0 0% 100%",
    secondary: "30 15% 95%",
    secondaryForeground: "0 0% 9%",
    muted: "30 15% 95%",
    mutedForeground: "0 0% 45%",
    accent: "340 75% 55%",
    accentForeground: "0 0% 100%",
    border: "30 10% 91%",
    input: "30 10% 91%",
    ring: "0 0% 9%",
    success: "145 63% 42%",
    successForeground: "0 0% 100%",
    warning: "32 95% 44%",
    warningForeground: "0 0% 100%",
    info: "210 90% 48%",
    infoForeground: "0 0% 100%",
    danger: "0 84% 60%",
    dangerForeground: "0 0% 100%",
  },
  dark: {
    background: "0 0% 5%",
    foreground: "0 0% 95%",
    card: "0 0% 8%",
    cardForeground: "0 0% 95%",
    primary: "0 0% 95%",
    primaryForeground: "0 0% 9%",
    secondary: "0 0% 12%",
    secondaryForeground: "0 0% 95%",
    muted: "0 0% 12%",
    mutedForeground: "0 0% 55%",
    accent: "340 75% 55%",
    accentForeground: "0 0% 100%",
    border: "0 0% 15%",
    input: "0 0% 15%",
    ring: "0 0% 95%",
    success: "145 60% 50%",
    successForeground: "0 0% 9%",
    warning: "35 95% 55%",
    warningForeground: "0 0% 9%",
    info: "210 95% 62%",
    infoForeground: "0 0% 9%",
    danger: "0 62.8% 30.6%",
    dangerForeground: "0 0% 95%",
  },
} as const;

export type DSColorSemantic = keyof typeof dsColors.light;
