/** Minimal UCI client. Transport-agnostic so tests can run the real engine under Node. */
export interface Transport {
  post(command: string): void;
  onLine(cb: (line: string) => void): void;
  terminate(): void;
}

export interface EngineLine {
  /** Centipawns from the side to move's point of view (mates are clamped to +-MATE_CP). */
  cp: number;
  mate?: number;
  pv: string[];
}

export interface Analysis {
  /** Best line first. */
  lines: EngineLine[];
  best: string;
}

export const MATE_CP = 10000;

export interface PlayOptions {
  elo: number;
  movetime: number;
}

export function parseInfo(line: string): (EngineLine & { multipv: number; depth: number }) | null {
  if (!line.startsWith("info ") || !line.includes(" score ") || !line.includes(" pv ")) return null;
  const tok = line.split(/\s+/);
  const at = (key: string) => tok.indexOf(key);
  const num = (key: string) => Number(tok[at(key) + 1]);
  const scoreAt = at("score");
  const kind = tok[scoreAt + 1];
  const value = Number(tok[scoreAt + 2]);
  const mate = kind === "mate" ? value : undefined;
  const cp = mate !== undefined ? Math.sign(mate) * (MATE_CP - Math.abs(mate)) : value;
  return {
    cp,
    mate,
    pv: tok.slice(at("pv") + 1),
    multipv: at("multipv") >= 0 ? num("multipv") : 1,
    depth: num("depth"),
  };
}

export class UciEngine {
  private waiter?: (line: string) => void;
  private chain: Promise<unknown> = Promise.resolve();

  constructor(private readonly transport: Transport) {
    transport.onLine((line) => this.waiter?.(line));
  }

  /** Handshake. Call once before anything else. */
  async init(): Promise<void> {
    await this.exchange(["uci"], (l) => l === "uciok");
    await this.exchange(["isready"], (l) => l === "readyok");
  }

  /** Full-strength search to a fixed depth. */
  analyse(fen: string, opts: { depth?: number; multipv?: number } = {}): Promise<Analysis> {
    const { depth = 12, multipv = 1 } = opts;
    return this.enqueue(async () => {
      const best = new Map<number, EngineLine & { depth: number }>();
      const out = await this.exchange(
        [
          "setoption name UCI_LimitStrength value false",
          `setoption name MultiPV value ${multipv}`,
          `position fen ${fen}`,
          `go depth ${depth}`,
        ],
        (l) => l.startsWith("bestmove"),
        (l) => {
          const info = parseInfo(l);
          const prev = info && best.get(info.multipv);
          if (info && (!prev || info.depth >= prev.depth)) best.set(info.multipv, info);
        },
      );
      const lines = [...best.entries()].sort((a, b) => a[0] - b[0]).map(([, v]) => v);
      return { lines, best: out.split(/\s+/)[1] ?? "(none)" };
    });
  }

  /** Strength-limited move, for playing as the opponent. Returns a UCI move. */
  play(fen: string, opts: PlayOptions): Promise<string> {
    return this.enqueue(async () => {
      const out = await this.exchange(
        [
          "setoption name MultiPV value 1",
          "setoption name UCI_LimitStrength value true",
          `setoption name UCI_Elo value ${Math.max(1320, opts.elo)}`,
          `position fen ${fen}`,
          `go movetime ${opts.movetime}`,
        ],
        (l) => l.startsWith("bestmove"),
      );
      return out.split(/\s+/)[1] ?? "(none)";
    });
  }

  terminate(): void {
    this.transport.terminate();
  }

  /** One search at a time: the engine is a single stateful process. */
  private enqueue<T>(job: () => Promise<T>): Promise<T> {
    const run = this.chain.then(job, job);
    this.chain = run.catch(() => undefined);
    return run;
  }

  private exchange(
    commands: string[],
    isDone: (line: string) => boolean,
    onLine?: (line: string) => void,
  ): Promise<string> {
    return new Promise((resolve) => {
      this.waiter = (line) => {
        onLine?.(line);
        if (isDone(line)) {
          this.waiter = undefined;
          resolve(line);
        }
      };
      for (const c of commands) this.transport.post(c);
    });
  }
}
