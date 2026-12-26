import { describe, expect, it } from "vitest";
import type { Analysis } from "../engine/uci";
import type { OpeningsDb } from "../openings/db";
import { PracticeSession, type SessionDeps } from "./session";

const emptyDb: OpeningsDb = {
  lines: [],
  families: [],
  names: new Map(),
  moves: new Map(),
  skipped: 0,
};

/** Engine stub: `analyse` replies are scripted per call, `play` returns a fixed move. */
function fakeEngine(analyses: Analysis[], playMove = "e7e5") {
  const queue = [...analyses];
  const calls = { analyse: 0, play: 0 };
  const engine: SessionDeps["engine"] = {
    analyse: async () => {
      calls.analyse++;
      const a = queue.shift();
      if (!a) throw new Error("unexpected analyse call");
      return a;
    },
    play: async () => {
      calls.play++;
      return playMove;
    },
  };
  return { engine, calls };
}

const line = (cp: number, move: string) => ({ cp, pv: [move] });

describe("PracticeSession", () => {
  it("grades a move that matches the engine's best as best, with one search", async () => {
    const { engine, calls } = fakeEngine([{ best: "e2e4", lines: [line(30, "e2e4")] }]);
    const s = new PracticeSession("white", { engine, db: emptyDb, elo: 1320 });
    const move = await s.userMove("e2", "e4");
    expect(move).toMatchObject({ san: "e4", grade: "best", lossPct: 0 });
    expect(calls.analyse).toBe(1);
  });

  it("flags a blunder and reports the better move and alternatives", async () => {
    const before: Analysis = {
      best: "e2e4",
      lines: [line(40, "e2e4"), line(30, "d2d4"), line(-300, "a2a3")],
    };
    // After 1.f3 the opponent (side to move) is a lot better.
    const after: Analysis = { best: "e7e5", lines: [line(450, "e7e5")] };
    const { engine } = fakeEngine([before, after]);
    const s = new PracticeSession("white", { engine, db: emptyDb, elo: 1320 });
    const move = await s.userMove("f2", "f3");
    expect(move?.grade).toBe("blunder");
    expect(move?.bestSan).toBe("e4");
    expect(move?.alternatives).toEqual(["d4"]);
    expect(move?.lossPct).toBeGreaterThan(30);
  });

  it("treats book moves as book without calling the engine", async () => {
    const db: OpeningsDb = {
      ...emptyDb,
      moves: new Map([["rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq -", ["e4", "d4"]]]),
    };
    const { engine, calls } = fakeEngine([]);
    const s = new PracticeSession("white", { engine, db, elo: 1320 });
    expect((await s.userMove("d2", "d4"))?.grade).toBe("book");
    expect(calls.analyse).toBe(0);
  });

  it("rejects illegal moves and moves out of turn", async () => {
    const { engine } = fakeEngine([]);
    const s = new PracticeSession("black", { engine, db: emptyDb, elo: 1320 });
    expect(await s.userMove("e2", "e4")).toBeNull(); // white to move, user is black
    const w = new PracticeSession("white", { engine, db: emptyDb, elo: 1320 });
    expect(await w.userMove("e2", "e5")).toBeNull();
  });

  it("plays a random book move for the computer, else asks the engine", async () => {
    const start = "rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq -";
    const db: OpeningsDb = { ...emptyDb, moves: new Map([[start, ["e4", "d4"]]]) };
    const { engine, calls } = fakeEngine([]);
    const book = new PracticeSession("black", { engine, db, elo: 1320, random: () => 0.9 });
    expect((await book.computerMove())?.san).toBe("d4");
    expect(calls.play).toBe(0);

    const offEngine = fakeEngine([], "e2e4");
    const off = new PracticeSession("black", { engine: offEngine.engine, db: emptyDb, elo: 1320 });
    expect((await off.computerMove())?.san).toBe("e4");
    expect(offEngine.calls.play).toBe(1);
  });

  it("restores a saved game and supports taking back the last user move", async () => {
    const { engine } = fakeEngine([{ best: "e2e4", lines: [line(30, "e2e4")] }]);
    const s = new PracticeSession("white", { engine, db: emptyDb, elo: 1320 });
    await s.userMove("e2", "e4");
    expect(s.takeBack()).toBe(true);
    expect(s.game.history()).toEqual([]);
    expect(s.moves).toEqual([]);

    const restored = new PracticeSession("white", { engine, db: emptyDb, elo: 1320 }, [
      { san: "e4", by: "user", fenBefore: "x", grade: "best" },
      { san: "e5", by: "computer", fenBefore: "y" },
    ]);
    expect(restored.game.history()).toEqual(["e4", "e5"]);
    expect(restored.isUserTurn()).toBe(true);
  });

  it("names the opening reached so far", async () => {
    const s0 = new PracticeSession("white", {
      engine: fakeEngine([]).engine,
      db: emptyDb,
      elo: 1320,
    });
    expect(s0.openingName()).toBeUndefined();
  });
});
