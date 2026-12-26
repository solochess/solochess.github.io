import { createEffect, createMemo, onCleanup, onMount } from "solid-js";
import { BoardController, type BoardState } from "./BoardController";
import "../vendor/chessground/assets/chessground.base.css";
import "../vendor/chessground/assets/chessground.brown.css";
import "../vendor/chessground/assets/chessground.cburnett.css";
import "./board-theme.css";

interface Props extends BoardState {
  onMove: (from: string, to: string) => void;
}

/** Solid owns the surrounding UI; the board itself is imperative and lives inside `ref`. */
export default function Board(props: Props) {
  let el!: HTMLDivElement;
  let board: BoardController | undefined;

  const state = createMemo<BoardState>(() => ({
    fen: props.fen,
    orientation: props.orientation,
    movableColor: props.movableColor,
    dests: props.dests,
    lastMove: props.lastMove,
    hint: props.hint,
  }));

  onMount(() => {
    board = new BoardController(el, state(), {
      onMove: (f, t) => {
        props.onMove(f, t);
        // Re-sync: if the handler rejected the move, props didn't change and the
        // piece would otherwise stay on the square the user dragged it to.
        board?.set(state());
      },
    });
  });
  createEffect(() => board?.set(state()));
  onCleanup(() => board?.destroy());

  return <div ref={el} class="board" />;
}
