import { Chess, type Square } from "chess.js";

export type Color = "white" | "black";
export type Dests = Map<Square, Square[]>;

/** SAN without check/mate markers, so book moves compare equal to played moves. */
export const normSan = (san: string): string => san.replace(/[+#]/g, "");

/** FEN without move counters: identifies a position regardless of move order. */
export const epdOf = (fen: string): string => fen.split(" ").slice(0, 4).join(" ");

/** Thin, UI-free wrapper around chess.js. Keep all chess rules behind this. */
export class Game {
  private chess: Chess;

  constructor(fen?: string) {
    this.chess = fen ? new Chess(fen) : new Chess();
  }

  fen(): string {
    return this.chess.fen();
  }

  epd(): string {
    return epdOf(this.chess.fen());
  }

  turn(): Color {
    return this.chess.turn() === "w" ? "white" : "black";
  }

  isGameOver(): boolean {
    return this.chess.isGameOver();
  }

  isCheckmate(): boolean {
    return this.chess.isCheckmate();
  }

  /** "1-0", "0-1", "1/2-1/2", or undefined while the game is on. */
  result(): string | undefined {
    if (!this.chess.isGameOver()) return undefined;
    if (this.chess.isCheckmate()) return this.chess.turn() === "w" ? "0-1" : "1-0";
    return "1/2-1/2";
  }

  /** Normalized SAN of every move played so far. */
  history(): string[] {
    return this.chess.history().map(normSan);
  }

  lastMove(): [string, string] | undefined {
    const last = this.chess.history({ verbose: true }).at(-1);
    return last ? [last.from, last.to] : undefined;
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

  /** Plays a move if legal. Promotions default to queen. Returns its normalized SAN, or null. */
  move(from: string, to: string, promotion: string = "q"): string | null {
    try {
      return normSan(this.chess.move({ from, to, promotion }).san);
    } catch {
      return null;
    }
  }

  /** Like `move`, but does not change the position. */
  preview(from: string, to: string, promotion: string = "q"): string | null {
    const san = this.move(from, to, promotion);
    if (san) this.chess.undo();
    return san;
  }

  /** Plays a move given in SAN. Returns false if it is not legal here. */
  playSan(san: string): boolean {
    try {
      this.chess.move(san);
      return true;
    } catch {
      return false;
    }
  }

  /** Plays a move in UCI notation ("e2e4", "e7e8q"). Returns its normalized SAN, or null. */
  playUci(uci: string): string | null {
    try {
      const m = this.chess.move({
        from: uci.slice(0, 2),
        to: uci.slice(2, 4),
        promotion: uci[4],
      });
      return normSan(m.san);
    } catch {
      return null;
    }
  }

  /** SAN of a UCI move in the current position, without playing it. */
  sanOfUci(uci: string): string | null {
    const san = this.playUci(uci);
    if (san) this.chess.undo();
    return san;
  }

  undo(): boolean {
    return this.chess.undo() !== null;
  }

  /** Origin/destination squares of a SAN move in the current position, without playing it. */
  squaresOf(san: string): { from: string; to: string } | null {
    try {
      const m = this.chess.move(san);
      this.chess.undo();
      return { from: m.from, to: m.to };
    } catch {
      return null;
    }
  }
}
