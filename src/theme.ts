export const THEMES = ["light", "dark"] as const;
export type Theme = (typeof THEMES)[number];

/** Reads the theme applied to <html>. */
export function getTheme(): Theme {
  return document.documentElement.dataset.theme === "dark" ? "dark" : "light";
}

/** Applies a theme to <html>, so portals rendered into <body> follow it too. */
export function setTheme(theme: Theme): void {
  document.documentElement.dataset.theme = theme;
}

/** Applies the system preference when no theme is set yet. */
export function initTheme(): void {
  if (document.documentElement.dataset.theme) return;
  const dark = window.matchMedia?.("(prefers-color-scheme: dark)").matches ?? false;
  setTheme(dark ? "dark" : "light");
}
