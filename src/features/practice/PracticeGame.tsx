import { createSignal, For, onMount, Show } from "solid-js";
import Board from "../../board/Board";
import { type Color, epdOf } from "../../chess/game";
import { isBad } from "../../engine/judge";
import type { UciEngine } from "../../engine/uci";
import { logMistake } from "../../mistakes/log";
import type { OpeningsDb } from "../../openings/db";
import { PracticeSession } from "../../practice/session";
import type { PlayedMove } from "../../practice/types";
import { NEW_TAB_TITLE } from "../../tabs/state";
import { patchTab, tabsState } from "../../tabs/store";

/** Opponent strength: Stockfish's lowest UCI_Elo. */
const OPPONENT_ELO = 1320;

const LABEL: Record<NonNullable<PlayedMove["grade"]>, { icon: string; text: string }> = {
  book: { icon: "📖", text: "Book move" },
  best: { icon: "✓", text: "Best move" },
  good: { icon: "✓", text: "Good move" },
  inaccuracy: { icon: "?!", text: "Inaccuracy" },
  mistake: { icon: "?", text: "Mistake" },
  blunder: { icon: "??", text: "Blunder" },
};

interface Props {
  tabId: string;
  color: Color;
  db: OpeningsDb;
  engine: UciEngine;
}

export default function PracticeGame(props: Props) {
  const saved = tabsState().tabs.find((t) => t.id === props.tabId)?.moves ?? [];
  const session = new PracticeSession(
    props.color,
    { engine: props.engine, db: props.db, elo: OPPONENT_ELO },
    saved,
  );

  const snapshot = () => ({
    fen: session.game.fen(),
    dests: session.isUserTurn() ? session.game.dests() : new Map(),
    userTurn: session.isUserTurn(),
    last: session.game.lastMove(),
    result: session.game.result(),
  });
  const [view, setView] = createSignal(snapshot());
  const [moves, setMoves] = createSignal<PlayedMove[]>([...session.moves]);
  const [busy, setBusy] = createSignal(false);
  const [feedback, setFeedback] = createSignal<PlayedMove>();
  const [blocked, setBlocked] = createSignal(false);
  const [revealed, setRevealed] = createSignal(false);

  const sync = () => {
    setView(snapshot());
    setMoves([...session.moves]);
  };

  const persist = () => {
    const opening = session.openingName();
    patchTab(props.tabId, {
      moves: [...session.moves],
      title: opening?.name ?? NEW_TAB_TITLE,
    });
  };

  const computerReply = async () => {
    setBusy(true);
    try {
      await session.computerMove();
    } finally {
      sync();
      persist();
      session.preanalyse();
      setBusy(false);
    }
  };

  onMount(() => {
    if (!session.isUserTurn() && !session.game.isGameOver()) void computerReply();
    else session.preanalyse();
  });

  const onMove = async (from: string, to: string) => {
    if (busy() || blocked() || !session.isUserTurn()) return;
    setBusy(true);
    setFeedback(undefined);
    setRevealed(false);
    const judging = session.userMove(from, to); // the move is played synchronously
    sync();
    const move = await judging;
    if (!move) {
      sync();
      setBusy(false);
      return;
    }
    setFeedback(move);
    persist();
    if (move.grade && isBad(move.grade)) {
      const before = session.moves.slice(0, -1).map((m) => m.san);
      logMistake({
        id: `${epdOf(move.fenBefore)}|${move.san}`,
        fen: move.fenBefore,
        color: props.color,
        path: before,
        played: move.san,
        better: [move.bestSan, ...(move.alternatives ?? [])].filter((s): s is string => !!s),
        grade: move.grade,
        lossPct: move.lossPct ?? 0,
        opening: session.openingName()?.name,
        tabId: props.tabId,
        at: Date.now(),
      });
      setBlocked(true);
      setBusy(false);
      return;
    }
    await computerReply();
  };

  const tryAgain = () => {
    if (!session.takeBack()) return;
    setBlocked(false);
    setFeedback(undefined);
    sync();
    persist();
  };

  const keepGoing = async () => {
    setBlocked(false);
    await computerReply();
  };

  const score = () => {
    const counts = { good: 0, inaccuracy: 0, mistake: 0, blunder: 0 };
    for (const m of moves()) {
      if (m.by !== "user" || !m.grade) continue;
      if (m.grade === "inaccuracy") counts.inaccuracy++;
      else if (m.grade === "mistake") counts.mistake++;
      else if (m.grade === "blunder") counts.blunder++;
      else counts.good++;
    }
    return counts;
  };

  const resultText = () => {
    const r = view().result;
    if (!r) return undefined;
    if (r === "1/2-1/2") return "Draw";
    const whiteWon = r === "1-0";
    return whiteWon === (props.color === "white") ? "You won! 🎉" : "You lost";
  };

  const opening = () => session.openingName();

  return (
    <div class="layout">
      <section>
        <Board
          fen={view().fen}
          orientation={props.color}
          movableColor={view().userTurn && !busy() && !blocked() ? props.color : undefined}
          dests={view().dests}
          lastMove={view().last}
          onMove={onMove}
        />
        <p class="status">
          <Show when={resultText()} fallback={busy() ? "…" : blocked() ? "" : "Your move"}>
            {resultText()}
          </Show>
        </p>
      </section>

      <section>
        <Show when={moves().length > 0} fallback={<p class="muted">Play your first move.</p>}>
          <h2>{opening()?.name ?? "Unnamed position"}</h2>
          <p class="muted">{opening()?.eco ?? "No opening recognised yet"}</p>
        </Show>

        <Show when={feedback()}>
          {(f) => (
            <div class={`feedback ${f().grade}`}>
              <strong>
                {LABEL[f().grade ?? "good"].icon} {LABEL[f().grade ?? "good"].text}
              </strong>
              <span> · {f().san}</span>
              <Show when={f().grade && isBad(f().grade ?? "good") && !revealed()}>
                <p>You're giving up a lot here. Want to try again?</p>
              </Show>
              <Show when={(f().bestSan && !blocked()) || revealed()}>
                <p>
                  Better:{" "}
                  <strong>
                    {[f().bestSan, ...(f().alternatives ?? [])].filter(Boolean).join(", ")}
                  </strong>
                </p>
              </Show>
              <Show when={blocked()}>
                <div class="row">
                  <button type="button" class="primary" onClick={tryAgain}>
                    Try again
                  </button>
                  <Show when={!revealed()}>
                    <button type="button" onClick={() => setRevealed(true)}>
                      Show better move
                    </button>
                  </Show>
                  <button type="button" onClick={keepGoing}>
                    Continue
                  </button>
                </div>
              </Show>
            </div>
          )}
        </Show>

        <p class="score">
          ✓ {score().good} · ?! {score().inaccuracy} · ? {score().mistake} · ?? {score().blunder}
        </p>

        <h3>Moves</h3>
        <ol class="movelist">
          <For each={moves()}>
            {(m, i) => (
              <li classList={{ [m.grade ?? ""]: m.by === "user" }}>
                <span class="ply">{i() % 2 === 0 ? `${i() / 2 + 1}.` : ""}</span> {m.san}
                <Show
                  when={
                    m.by === "user" &&
                    m.grade &&
                    m.grade !== "best" &&
                    m.grade !== "good" &&
                    m.grade !== "book"
                  }
                >
                  <small> {LABEL[m.grade ?? "good"].icon}</small>
                </Show>
              </li>
            )}
          </For>
        </ol>
      </section>
    </div>
  );
}
