import { describe, expect, it } from "vitest";
import { locales } from "./index";
import en from "./locales/en.json";
import { interpolate, pickLanguage } from "./resolve";

const placeholders = (s: string): string[] =>
  [...s.matchAll(/\{(\w+)\}/g)].map((m) => m[1] ?? "").sort();

describe("pickLanguage", () => {
  const available = ["en", "pt", "de"];

  it("uses the first requested language we have", () => {
    expect(pickLanguage(["fr", "de", "en"], available)).toBe("de");
  });

  it("matches a regional tag to its base language", () => {
    expect(pickLanguage(["pt-BR"], available)).toBe("pt");
    expect(pickLanguage(["PT-pt"], available)).toBe("pt");
  });

  it("prefers an exact regional file over the base language", () => {
    expect(pickLanguage(["pt-BR"], ["en", "pt", "pt-BR"])).toBe("pt-BR");
  });

  it("falls back to English", () => {
    expect(pickLanguage(["ja", "fr"], available)).toBe("en");
    expect(pickLanguage([], available)).toBe("en");
  });
});

describe("interpolate", () => {
  it("fills placeholders and leaves unknown ones alone", () => {
    expect(interpolate("{a} of {b}", { a: 1, b: "x" })).toBe("1 of x");
    expect(interpolate("{a} {zzz}", { a: 1 })).toBe("1 {zzz}");
    expect(interpolate("plain")).toBe("plain");
  });
});

describe("locale files", () => {
  it("include English", () => {
    expect(Object.keys(locales)).toContain("en");
  });

  for (const [code, dict] of Object.entries(locales)) {
    describe(code, () => {
      it("has exactly the same keys as en.json", () => {
        expect(Object.keys(dict).sort()).toEqual(Object.keys(en).sort());
      });

      it("has no empty values and a language name", () => {
        for (const [key, value] of Object.entries(dict)) {
          expect(value.trim(), key).not.toBe("");
        }
        expect(dict["language.name"]).toBeTruthy();
      });

      it("uses the same {placeholders} as en.json", () => {
        for (const [key, value] of Object.entries(en)) {
          expect(placeholders(dict[key] ?? ""), key).toEqual(placeholders(value));
        }
      });
    });
  }
});
