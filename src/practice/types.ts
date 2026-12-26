import type { Grade } from "../engine/judge";

export interface PlayedMove {
  san: string;
  by: "user" | "computer";
  /** Position before the move (full FEN). */
  fenBefore: string;
  /** Set for the user's moves once judged. */
  grade?: Grade;
  /** Winning chances lost, in percentage points. */
  lossPct?: number;
  /** Engine's preferred move, when it differs from the one played. */
  bestSan?: string;
  /** Other strong moves, best first (excludes the move played). */
  alternatives?: string[];
}
