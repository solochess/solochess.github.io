import { createSignal } from "solid-js";
import type { Color } from "../chess/game";
import type { Grade } from "../engine/judge";

/** A position where the user went wrong, kept so it can be practised again. */
export interface Mistake {
  /** EPD of the position + the move played. */
  id: string;
  fen: string;
  color: Color;
  /** Moves leading to the position. */
  path: string[];
  played: string;
  /** Moves the engine liked here, best first. */
  better: string[];
  grade: Grade;
  lossPct: number;
  opening?: string;
  tabId: string;
  /** Epoch ms of the latest occurrence. */
  at: number;
  /** How many times this exact mistake was made. */
  count: number;
}

export type MistakeLog = Record<string, Mistake>;

export function recordMistake(log: MistakeLog, m: Omit<Mistake, "count">): MistakeLog {
  const prev = log[m.id];
  return { ...log, [m.id]: { ...m, count: (prev?.count ?? 0) + 1 } };
}

const KEY = "solochess:mistakes:v1";

export function loadMistakes(storage?: Pick<Storage, "getItem">): MistakeLog {
  try {
    const raw = (storage ?? localStorage).getItem(KEY);
    return raw ? (JSON.parse(raw) as MistakeLog) : {};
  } catch {
    return {};
  }
}

export function saveMistakes(log: MistakeLog, storage?: Pick<Storage, "setItem">): void {
  try {
    (storage ?? localStorage).setItem(KEY, JSON.stringify(log));
  } catch {
    // Storage full or blocked: the log just won't persist.
  }
}

const [log, setLog] = createSignal<MistakeLog>(loadMistakes());

export const mistakes = log;

export function logMistake(m: Omit<Mistake, "count">): void {
  const next = recordMistake(log(), m);
  setLog(next);
  saveMistakes(next);
}
