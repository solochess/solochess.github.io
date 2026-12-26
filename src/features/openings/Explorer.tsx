import { createMemo, createSignal, For, Show } from "solid-js";
import Board from "../../board/Board";
import { Game } from "../../chess/game";
import { t } from "../../i18n";
import type { Family, OpeningsDb } from "../../openings/db";
import OpeningPicker from "./OpeningPicker";
import { useOpenings } from "./useOpenings";

type Named = { eco: string; name: string } | undefined;

export default function Explorer() {
  const db = useOpenings();
  return (
    <Show when={db()} fallback={<p class="muted">{t("loading.openings")}</p>}>
      {(loaded) => <ExplorerBoard db={loaded()} />}
    </Show>
  );
}

function ExplorerBoard(props: { db: OpeningsDb }) {
  const game = new Game();
  /** Opening name after each ply (index 0 = start); carries over when a position is unnamed. */
  let names: Named[] = [undefined];

  const snapshot = () => ({
    fen: game.fen(),
    turn: game.turn(),
    dests: game.dests(),
    epd: game.epd(),
    ply: game.history().length,
  });
  const [view, setView] = createSignal(snapshot());
  const [lastMove, setLastMove] = createSignal<[string, string] | undefined>();
  const [flipped, setFlipped] = createSignal(false);
  const [family, setFamily] = createSignal<string>();

  const current = () => names[view().ply];

  const afterMove = (last?: [string, string]) => {
    const v = snapshot();
    names = names.slice(0, v.ply);
    names[v.ply] = props.db.names.get(v.epd) ?? names[v.ply - 1];
    setLastMove(last);
    setView(v);
  };

  const onMove = (from: string, to: string) => {
    if (game.move(from, to)) afterMove([from, to]);
  };

  const playSan = (san: string) => {
    const sq = game.squaresOf(san);
    if (sq && game.playSan(san)) afterMove([sq.from, sq.to]);
  };

  const undo = () => {
    if (!game.undo()) return;
    names = names.slice(0, game.history().length + 1);
    setLastMove(undefined);
    setView(snapshot());
  };

  const loadFamily = (f: Family) => {
    while (game.undo()) {}
    names = [undefined];
    setView(snapshot());
    const line = f.lines[0];
    if (!line) return;
    for (const san of line.sans) {
      const sq = game.squaresOf(san);
      game.playSan(san);
      const v = snapshot();
      names[v.ply] = props.db.names.get(v.epd) ?? names[v.ply - 1];
      if (sq) setLastMove([sq.from, sq.to]);
    }
    setView(snapshot());
    setFamily(f.name);
  };

  const bookMoves = createMemo(() =>
    (props.db.moves.get(view().epd) ?? []).map((san) => {
      game.playSan(san);
      const name = props.db.names.get(game.epd())?.name;
      game.undo();
      return { san, name };
    }),
  );

  return (
    <div class="layout">
      <section>
        <Board
          fen={view().fen}
          orientation={flipped() ? "black" : "white"}
          movableColor={view().turn}
          dests={view().dests}
          lastMove={lastMove()}
          onMove={onMove}
        />
        <div class="row">
          <button type="button" onClick={undo} disabled={view().ply === 0}>
            {t("explore.undo")}
          </button>
          <button type="button" onClick={() => loadFamily({ name: "", lines: [] })}>
            {t("explore.reset")}
          </button>
          <button type="button" onClick={() => setFlipped((f) => !f)}>
            {t("explore.flip")}
          </button>
        </div>
      </section>
      <section>
        <h2>{current()?.name ?? t("explore.play")}</h2>
        <p class="muted">{current()?.eco ?? t("explore.hint")}</p>
        <Show
          when={bookMoves().length > 0}
          fallback={<p class="muted">{t("explore.outOfBook")}</p>}
        >
          <h3>{t("explore.bookMoves")}</h3>
          <ul class="chips">
            <For each={bookMoves()}>
              {(m) => (
                <li>
                  <button type="button" onClick={() => playSan(m.san)}>
                    <strong>{m.san}</strong>
                    <Show when={m.name}>
                      <small>{m.name}</small>
                    </Show>
                  </button>
                </li>
              )}
            </For>
          </ul>
        </Show>
        <h3>{t("explore.browse")}</h3>
        <OpeningPicker db={props.db} selected={family()} onPick={loadFamily} />
      </section>
    </div>
  );
}
