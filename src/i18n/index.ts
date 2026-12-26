import { createEffect, createMemo, createRoot, createSignal } from "solid-js";
import en from "./locales/en.json";
import { interpolate, pickLanguage } from "./resolve";

export type Key = keyof typeof en;
type Dict = Record<string, string>;

/**
 * Every `locales/<code>.json` is picked up automatically, so adding a language means adding
 * one file. See docs/TRANSLATING.md.
 */
const files = import.meta.glob<Dict>("./locales/*.json", { eager: true, import: "default" });
export const locales: Record<string, Dict> = Object.fromEntries(
  Object.entries(files).flatMap(([path, dict]) => {
    const code = /\/([^/]+)\.json$/.exec(path)?.[1];
    return code ? [[code, dict]] : [];
  }),
);
const codes = Object.keys(locales);

export const languageOptions = codes
  .map((code) => ({ code, name: locales[code]?.["language.name"] ?? code }))
  .sort((a, b) => a.name.localeCompare(b.name));

const KEY = "solochess:lang";
export type LanguagePref = "auto" | string;

const readPref = (): LanguagePref => {
  try {
    const saved = localStorage.getItem(KEY);
    return saved && codes.includes(saved) ? saved : "auto";
  } catch {
    return "auto";
  }
};

const [pref, setPref] = createSignal<LanguagePref>(readPref());
export const languagePref = pref;

export function setLanguagePref(next: LanguagePref): void {
  setPref(next);
  try {
    localStorage.setItem(KEY, next);
  } catch {
    // Storage blocked: the choice just won't persist.
  }
}

/** Active language code: the saved choice, else the device's language, else English. */
export const language = createMemo(() => {
  const p = pref();
  return p !== "auto" && codes.includes(p) ? p : pickLanguage(navigator.languages ?? [], codes);
});

createRoot(() => {
  createEffect(() => {
    document.documentElement.lang = language();
  });
});

/** Translates a key in the active language; missing keys fall back to English. */
export function t(key: Key, params?: Record<string, string | number>): string {
  return interpolate(locales[language()]?.[key] ?? en[key], params);
}
