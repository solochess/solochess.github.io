import { createSignal } from "solid-js";
import Board from "./board/Board";
import { Game } from "./chess/game";

export default function App() {
  const game = new Game();
  const [fen, setFen] = createSignal(game.fen());
  const [turn, setTurn] = createSignal(game.turn());
  const [dests, setDests] = createSignal(game.dests());

  const onMove = (from: string, to: string) => {
    if (!game.move(from, to)) return;
    setFen(game.fen());
    setTurn(game.turn());
    setDests(game.dests());
  };

  return (
    <main>
      <h1>Solochess ♟️</h1>
      <Board
        fen={fen()}
        orientation="white"
        movableColor={turn()}
        dests={dests()}
        onMove={onMove}
      />
    </main>
  );
}
