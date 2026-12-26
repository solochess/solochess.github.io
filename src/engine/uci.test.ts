import { type ChildProcessWithoutNullStreams, spawn } from "node:child_process";
import { fileURLToPath } from "node:url";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { gradeFromLoss, lossPercent, winPercent } from "./judge";
import { MATE_CP, parseInfo, type Transport, UciEngine } from "./uci";

const ENGINE = fileURLToPath(
  new URL("../../public/vendor/stockfish/stockfish-19-lite-single.js", import.meta.url),
);

function nodeTransport(): Transport & { proc: ChildProcessWithoutNullStreams } {
  const proc = spawn(process.execPath, [ENGINE], { stdio: "pipe" });
  return {
    proc,
    post: (c) => proc.stdin.write(`${c}\n`),
    onLine: (cb) => {
      let buf = "";
      proc.stdout.on("data", (d) => {
        buf += d;
        const parts = buf.split("\n");
        buf = parts.pop() ?? "";
        for (const p of parts) cb(p.trim());
      });
    },
    terminate: () => proc.kill(),
  };
}

describe("parseInfo", () => {
  it("parses centipawn and mate scores", () => {
    const cp = parseInfo("info depth 12 seldepth 20 multipv 2 score cp -31 nodes 1 pv e7e5 g1f3");
    expect(cp).toMatchObject({ cp: -31, multipv: 2, depth: 12, pv: ["e7e5", "g1f3"] });
    const mate = parseInfo("info depth 5 multipv 1 score mate 3 pv d1h5");
    expect(mate?.mate).toBe(3);
    expect(mate?.cp).toBe(MATE_CP - 3);
    expect(parseInfo("info string hello")).toBeNull();
  });
});

describe("judge", () => {
  it("maps centipawns to winning chances", () => {
    expect(winPercent(0)).toBeCloseTo(50);
    expect(winPercent(300)).toBeGreaterThan(70);
    expect(winPercent(-300)).toBeLessThan(30);
  });

  it("grades by win% lost", () => {
    expect(gradeFromLoss(0)).toBe("best");
    expect(gradeFromLoss(5)).toBe("good");
    expect(gradeFromLoss(12)).toBe("inaccuracy");
    expect(gradeFromLoss(25)).toBe("mistake");
    expect(gradeFromLoss(45)).toBe("blunder");
  });

  it("measures loss from the user's point of view", () => {
    // Best was +100 for the user; after the move the opponent is +400 => the user dropped a lot.
    const loss = lossPercent({ cp: 100, pv: [] }, { cp: 400, pv: [] });
    expect(loss).toBeGreaterThan(30);
    expect(lossPercent({ cp: 100, pv: [] }, { cp: -100, pv: [] })).toBe(0);
  });
});

describe("UciEngine with real Stockfish", () => {
  let engine: UciEngine;
  beforeAll(async () => {
    engine = new UciEngine(nodeTransport());
    await engine.init();
  }, 30000);
  afterAll(() => engine.terminate());

  const START = "rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1";

  it("analyses with several lines", async () => {
    const a = await engine.analyse(START, { depth: 8, multipv: 3 });
    expect(a.lines).toHaveLength(3);
    expect(a.best).toMatch(/^[a-h][1-8][a-h][1-8]/);
  }, 30000);

  it("sees a free queen as a huge swing", async () => {
    // White to move can take the undefended black queen on d5.
    const fen = "rnb1kbnr/ppp1pppp/8/3q4/3P4/8/PPP1PPPP/RNBQKBNR w KQkq - 0 3";
    const a = await engine.analyse(fen, { depth: 8 });
    expect(a.lines[0]?.cp).toBeGreaterThan(300);
  }, 30000);

  it("plays a legal strength-limited move", async () => {
    const move = await engine.play(START, { elo: 1320, movetime: 100 });
    expect(move).toMatch(/^[a-h][1-8][a-h][1-8]/);
  }, 30000);
});
