// @vitest-environment jsdom
import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { Game } from "../chess/game";
import { BoardController } from "./BoardController";

describe("BoardController", () => {
  let el: HTMLElement;

  beforeEach(() => {
    el = document.createElement("div");
    document.body.appendChild(el);
  });
  afterEach(() => el.remove());

  const stateFor = (game: Game) => ({
    fen: game.fen(),
    orientation: "white" as const,
    movableColor: game.turn(),
    dests: game.dests(),
  });

  it("renders 32 pieces for the starting position", () => {
    const game = new Game();
    const board = new BoardController(el, stateFor(game), { onMove: () => {} });
    expect(el.querySelectorAll("piece:not(.ghost)")).toHaveLength(32);
    board.destroy();
  });

  it("updates pieces when the state changes", () => {
    const game = new Game();
    const board = new BoardController(el, stateFor(game), { onMove: () => {} });
    game.move("e2", "e4");
    board.set(stateFor(game));
    expect(el.querySelectorAll("piece:not(.ghost)")).toHaveLength(32);
    expect(el.querySelector("piece.pawn.white")).not.toBeNull();
    board.destroy();
  });
});
