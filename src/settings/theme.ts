import { createEffect, createRoot, createSignal } from "solid-js";

export type ThemePref = "auto" | "light" | "dark";
const KEY = "solochess:theme";
const THEME_COLOR = { light: "#e9e8e4", dark: "#16181d" };

const readPref = (): ThemePref => {
  try {
    const saved = localStorage.getItem(KEY);
    return saved === "light" || saved === "dark" ? saved : "auto";
  } catch {
    return "auto";
  }
};

const [pref, setPref] = createSignal<ThemePref>(readPref());
export const themePref = pref;

export function setThemePref(next: ThemePref): void {
  setPref(next);
  try {
    localStorage.setItem(KEY, next);
  } catch {
    // Storage blocked: the choice just won't persist.
  }
}

/**
 * "auto" leaves everything to the device (`color-scheme: light dark` + `light-dark()` in the CSS).
 * An explicit choice sets `data-theme`, which pins `color-scheme`. index.html applies the saved
 * choice before first paint to avoid a flash.
 */
export function applyTheme(next: ThemePref, root: HTMLElement = document.documentElement): void {
  if (next === "auto") delete root.dataset.theme;
  else root.dataset.theme = next;

  for (const meta of document.querySelectorAll<HTMLMetaElement>('meta[name="theme-color"]')) {
    meta.dataset.auto ??= meta.content;
    meta.content = next === "auto" ? meta.dataset.auto : THEME_COLOR[next];
  }
}

createRoot(() => {
  createEffect(() => applyTheme(pref()));
});
