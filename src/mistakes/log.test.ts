import { describe, expect, it } from "vitest";
import { loadMistakes, type Mistake, recordMistake, saveMistakes } from "./log";

const base: Omit<Mistake, "count"> = {
  id: "epd|Qh5",
  fen: "f",
  color: "white",
  path: ["e4", "e5"],
  played: "Qh5",
  better: ["Nf3"],
  grade: "mistake",
  lossPct: 22,
  tabId: "t1",
  at: 1,
};

describe("mistake log", () => {
  it("counts repeats of the same mistake and keeps the latest data", () => {
    let log = recordMistake({}, base);
    log = recordMistake(log, { ...base, at: 5, lossPct: 25 });
    expect(Object.keys(log)).toHaveLength(1);
    expect(log[base.id]).toMatchObject({ count: 2, at: 5, lossPct: 25 });
  });

  it("round-trips through storage and survives corrupt data", () => {
    const store = new Map<string, string>();
    const storage = {
      getItem: (k: string) => store.get(k) ?? null,
      setItem: (k: string, v: string) => void store.set(k, v),
    };
    saveMistakes(recordMistake({}, base), storage);
    expect(loadMistakes(storage)[base.id]?.count).toBe(1);
    store.set("solochess:mistakes:v1", "{not json");
    expect(loadMistakes(storage)).toEqual({});
  });
});
