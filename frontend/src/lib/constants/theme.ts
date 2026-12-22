export type ThemeMode = "light" | "dark";

export const THEME_CONFIG = {
  storageKey: "snapledger-theme",
  defaultMode: "light" as ThemeMode,
} as const;

export const THEME_LABELS = {
  lightMode: "Light Mode",
  darkMode: "Dark Mode",
  switchToDark: "Switch to dark mode",
  switchToLight: "Switch to light mode",
} as const;
