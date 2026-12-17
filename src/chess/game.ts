import { Chess, type Square } from "chess.js";

export type Color = "white" | "black";
export type Dests = Map<Square, Square[]>;

/** Thin, UI-free wrapper around chess.js. Keep all chess rules behind this. */
export class Game {
  private chess: Chess;

  constructor(fen?: string) {
    this.chess = fen ? new Chess(fen) : new Chess();
  }

  fen(): string {
    return this.chess.fen();
  }

  turn(): Color {
    return this.chess.turn() === "w" ? "white" : "black";
  }

  isGameOver(): boolean {
    return this.chess.isGameOver();
  }

  /** Legal destinations per origin square, in the shape chessground expects. */
  dests(): Dests {
    const dests: Dests = new Map();
    for (const move of this.chess.moves({ verbose: true })) {
      const list = dests.get(move.from);
      if (list) {
        if (!list.includes(move.to)) list.push(move.to);
      } else {
        dests.set(move.from, [move.to]);
      }
    }
    return dests;
  }

  /** Plays a move if legal. Promotions default to queen. Returns false if illegal. */
  move(from: string, to: string, promotion: string = "q"): boolean {
    try {
      this.chess.move({ from, to, promotion });
      return true;
    } catch {
      return false;
    }
  }
}
