import { beforeAll, describe, expect, it } from "vitest";
import { buildDb, type OpeningsDb, parsePgnMoves } from "./db";

describe("parsePgnMoves", () => {
  it("strips move numbers and check markers", () => {
    expect(parsePgnMoves("1. e4 e5 2. Nf3 Nc6 3. Bb5+")).toEqual(["e4", "e5", "Nf3", "Nc6", "Bb5"]);
  });
});

describe("buildDb (full vendored dataset)", () => {
  let db: OpeningsDb;
  beforeAll(() => {
    const files = import.meta.glob<string>("../vendor/chess-openings/*.tsv", {
      query: "?raw",
      import: "default",
      eager: true,
    });
    db = buildDb(Object.values(files));
  });

  it("replays every line", () => {
    expect(db.skipped).toBe(0);
    expect(db.lines.length).toBeGreaterThan(3500);
  });

  it("groups lines into families, shortest first", () => {
    const italian = db.families.find((f) => f.name === "Italian Game");
    expect(italian).toBeDefined();
    expect(italian?.lines[0]?.sans).toEqual(["e4", "e5", "Nf3", "Nc6", "Bc4"]);
  });

  it("names a position regardless of move order (transposition)", () => {
    const names = [...db.names.values()].map((n) => n.name);
    expect(names).toContain("Italian Game");
    expect(db.names.size).toBeGreaterThan(3000);
  });

  it("offers book continuations", () => {
    const start = "rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq -";
    expect(db.moves.get(start)).toContain("e4");
    expect(db.moves.get(start)).toContain("d4");
  });
});
