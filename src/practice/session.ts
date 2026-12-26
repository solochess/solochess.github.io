import { type Color, Game } from "../chess/game";
import { type Grade, gradeFromLoss, lossPercent } from "../engine/judge";
import { type Analysis, type EngineLine, MATE_CP, type UciEngine } from "../engine/uci";
import type { OpeningsDb } from "../openings/db";
import type { PlayedMove } from "./types";

export interface SessionDeps {
  engine: Pick<UciEngine, "analyse" | "play">;
  db: OpeningsDb;
  /** Opponent strength (Stockfish UCI_Elo, min 1320). */
  elo: number;
  random?: () => number;
}

const ANALYSIS_DEPTH = 12;
const OPPONENT_MOVETIME_MS = 400;
/** Alternatives must be at most this many win% worse than the best move. */
const ALTERNATIVE_WINDOW = 10;

/** One game against the computer: the user plays `color`, judged move by move. */
export class PracticeSession {
  readonly game = new Game();
  readonly moves: PlayedMove[];
  private analyses = new Map<string, Promise<Analysis>>();

  constructor(
    readonly color: Color,
    private readonly deps: SessionDeps,
    saved: PlayedMove[] = [],
  ) {
    this.moves = [...saved];
    for (const m of saved) {
      if (!this.game.playSan(m.san)) throw new Error(`Cannot restore move ${m.san}`);
    }
  }

  isUserTurn(): boolean {
    return !this.game.isGameOver() && this.game.turn() === this.color;
  }

  /** Name of the most recent named opening along the game so far. */
  openingName(): { eco: string; name: string } | undefined {
    const replay = new Game();
    let found: { eco: string; name: string } | undefined;
    for (const m of this.moves) {
      replay.playSan(m.san);
      found = this.deps.db.names.get(replay.epd()) ?? found;
    }
    return found;
  }

  /** Start thinking about the user's position while they do. */
  preanalyse(): void {
    if (this.isUserTurn()) void this.analysis(this.game.fen());
  }

  private analysis(fen: string): Promise<Analysis> {
    let a = this.analyses.get(fen);
    if (!a) {
      a = this.deps.engine.analyse(fen, { depth: ANALYSIS_DEPTH, multipv: 3 });
      this.analyses.set(fen, a);
    }
    return a;
  }

  /** Plays and judges the user's move. Returns null if the move is illegal here. */
  async userMove(from: string, to: string): Promise<PlayedMove | null> {
    if (!this.isUserTurn()) return null;
    const fenBefore = this.game.fen();
    const epdBefore = this.game.epd();
    const san = this.game.move(from, to);
    if (!san) return null;
    const played: PlayedMove = { san, by: "user", fenBefore };
    const fenAfter = this.game.fen();
    const over = this.game.isGameOver();
    const mated = this.game.isCheckmate();
    const uci = from + to + (san.includes("=") ? "q" : "");
    this.moves.push(played);

    if (this.deps.db.moves.get(epdBefore)?.includes(san)) {
      played.grade = "book";
      return played;
    }

    const before = await this.analysis(fenBefore);
    const top = before.lines[0];
    if (!top || uci === before.best) {
      played.grade = "best";
      played.lossPct = 0;
      return played;
    }

    const after: EngineLine = over
      ? { cp: mated ? -MATE_CP : 0, pv: [] }
      : ((await this.deps.engine.analyse(fenAfter, { depth: ANALYSIS_DEPTH })).lines[0] ?? {
          cp: 0,
          pv: [],
        });
    const loss = lossPercent(top, after);
    const grade: Exclude<Grade, "book"> = gradeFromLoss(loss);
    played.grade = grade;
    played.lossPct = Math.round(loss * 10) / 10;

    if (grade !== "best" && grade !== "good") {
      const replay = new Game(fenBefore);
      played.bestSan = replay.sanOfUci(before.best) ?? undefined;
      played.alternatives = before.lines
        .filter((l) => l.pv[0] && l.pv[0] !== uci && l.pv[0] !== before.best)
        .filter((l) => lossFromBest(top, l) <= ALTERNATIVE_WINDOW)
        .map((l) => replay.sanOfUci(l.pv[0] ?? ""))
        .filter((s): s is string => !!s);
    }
    return played;
  }

  /** Takes back the user's last move (e.g. "try again"), as long as the computer hasn't replied. */
  takeBack(): boolean {
    const last = this.moves[this.moves.length - 1];
    if (last?.by !== "user") return false;
    this.moves.pop();
    return this.game.undo();
  }

  /** The computer replies: a random book move while in the dataset, then limited-strength Stockfish. */
  async computerMove(): Promise<PlayedMove | undefined> {
    if (this.game.isGameOver() || this.game.turn() === this.color) return undefined;
    const fenBefore = this.game.fen();
    const book = this.deps.db.moves.get(this.game.epd());
    let san: string | null = null;
    if (book && book.length > 0) {
      const pick = book[Math.floor((this.deps.random ?? Math.random)() * book.length)];
      if (pick && this.game.playSan(pick)) san = pick;
    }
    if (!san) {
      const uci = await this.deps.engine.play(fenBefore, {
        elo: this.deps.elo,
        movetime: OPPONENT_MOVETIME_MS,
      });
      san = this.game.playUci(uci);
    }
    if (!san) return undefined;
    const move: PlayedMove = { san, by: "computer", fenBefore };
    this.moves.push(move);
    return move;
  }
}

const lossFromBest = (best: EngineLine, other: EngineLine): number =>
  lossPercent(best, {
    cp: -other.cp,
    pv: [],
  });
