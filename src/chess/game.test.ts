import { describe, expect, it } from "vitest";
import { Game } from "./game";

describe("Game", () => {
  it("starts with white to move and 20 legal moves", () => {
    const game = new Game();
    expect(game.turn()).toBe("white");
    const total = [...game.dests().values()].reduce((n, d) => n + d.length, 0);
    expect(total).toBe(20);
  });

  it("plays legal moves and flips the turn", () => {
    const game = new Game();
    expect(game.move("e2", "e4")).toBe("e4");
    expect(game.turn()).toBe("black");
    expect(game.fen()).toContain("4P3");
  });

  it("rejects illegal moves without changing state", () => {
    const game = new Game();
    const before = game.fen();
    expect(game.move("e2", "e5")).toBeNull();
    expect(game.fen()).toBe(before);
  });

  it("exposes dests per origin square without duplicates (promotions)", () => {
    const game = new Game("8/P7/8/8/8/8/8/k6K w - - 0 1");
    expect(game.dests().get("a7")).toEqual(["a8"]);
  });

  it("detects game over (fool's mate)", () => {
    const game = new Game();
    for (const [f, t] of [
      ["f2", "f3"],
      ["e7", "e5"],
      ["g2", "g4"],
      ["d8", "h4"],
    ]) {
      game.move(f, t);
    }
    expect(game.isGameOver()).toBe(true);
  });
});

describe("Game helpers", () => {
  it("previews moves without playing them", () => {
    const game = new Game();
    const before = game.fen();
    expect(game.preview("g1", "f3")).toBe("Nf3");
    expect(game.fen()).toBe(before);
  });

  it("normalizes check markers in SAN and history", () => {
    const game = new Game();
    for (const san of ["e4", "e5", "Qh5", "Nc6", "Bc4", "Nf6", "Qxf7#"]) game.playSan(san);
    expect(game.history().at(-1)).toBe("Qxf7");
  });

  it("gives the squares of a SAN move", () => {
    expect(new Game().squaresOf("Nf3")).toEqual({ from: "g1", to: "f3" });
  });
});
