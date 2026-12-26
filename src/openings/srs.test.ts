import { describe, expect, it } from "vitest";
import { type Card, DAY_MS, dueCards, grade, hintLevel } from "./srs";

const base = { id: "x|e4", path: [], san: "e4" };
const NOW = 1_000_000;

describe("srs", () => {
  it("promotes a new card to box 1 on a correct first try (due in 1 day)", () => {
    const c = grade(undefined, base, true, NOW);
    expect(c.box).toBe(1);
    expect(c.due).toBe(NOW + DAY_MS);
  });

  it("starts a new card in box 0, due immediately, when missed", () => {
    const c = grade(undefined, base, false, NOW);
    expect(c.box).toBe(0);
    expect(c.due).toBe(NOW);
  });

  it("promotes due cards, resets missed ones, and ignores correct answers before they're due", () => {
    const due: Card = { ...base, box: 2, due: NOW - 1 };
    expect(grade(due, base, true, NOW).box).toBe(3);
    expect(grade(due, base, false, NOW).box).toBe(0);
    const later: Card = { ...base, box: 2, due: NOW + DAY_MS };
    expect(grade(later, base, true, NOW)).toBe(later);
  });

  it("caps the box", () => {
    const top: Card = { ...base, box: 6, due: NOW };
    expect(grade(top, base, true, NOW).box).toBe(6);
  });

  it("lists due cards oldest first", () => {
    const a: Card = { ...base, id: "a", box: 1, due: 5 };
    const b: Card = { ...base, id: "b", box: 1, due: 3 };
    const c: Card = { ...base, id: "c", box: 1, due: NOW + 1 };
    expect(dueCards([a, b, c], NOW).map((x) => x.id)).toEqual(["b", "a"]);
  });

  it("fades hints with the box", () => {
    expect(hintLevel(undefined)).toBe("arrow");
    expect(hintLevel({ ...base, box: 2, due: 0 })).toBe("origin");
    expect(hintLevel({ ...base, box: 4, due: 0 })).toBe("none");
  });
});
