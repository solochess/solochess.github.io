import type { Color, Dests } from "../chess/game";
import type { Api } from "../vendor/chessground/api.js";
import { Chessground } from "../vendor/chessground/chessground.js";
import type { Key } from "../vendor/chessground/types.js";

export interface BoardState {
  fen: string;
  orientation: Color;
  /** Side allowed to move; undefined = board is read-only. */
  movableColor?: Color;
  dests: Dests;
  lastMove?: [string, string];
  /** Hint drawn on the board: an arrow (from + to) or a circle on one square (from only). */
  hint?: { from: string; to?: string };
}

export interface BoardOptions {
  onMove: (from: string, to: string) => void;
}

/**
 * Framework-free wrapper around chessground. Nothing outside this file should
 * import from `vendor/chessground`, so the board stays swappable.
 */
export class BoardController {
  private api: Api;

  constructor(el: HTMLElement, initial: BoardState, opts: BoardOptions) {
    this.api = Chessground(el, {
      ...toConfig(initial),
      movable: {
        ...toConfig(initial).movable,
        free: false,
        events: { after: (from, to) => opts.onMove(from, to) },
      },
    });
  }

  set(state: BoardState): void {
    this.api.set(toConfig(state));
  }

  destroy(): void {
    this.api.destroy();
  }
}

function toConfig(s: BoardState) {
  return {
    fen: s.fen,
    orientation: s.orientation,
    turnColor: s.movableColor,
    lastMove: s.lastMove as Key[] | undefined,
    drawable: {
      autoShapes: s.hint
        ? [{ orig: s.hint.from as Key, dest: s.hint.to as Key | undefined, brush: "green" }]
        : [],
    },
    movable: {
      color: s.movableColor,
      dests: s.dests as Map<Key, Key[]>,
    },
  };
}
