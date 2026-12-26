import type { EngineLine } from "./uci";

export type Grade = "book" | "best" | "good" | "inaccuracy" | "mistake" | "blunder";

/** Lichess's formula: centipawns -> winning chances in percent (0..100). */
export function winPercent(cp: number): number {
  const clamped = Math.max(-1000, Math.min(1000, cp));
  return 50 + 50 * (2 / (1 + Math.exp(-0.00368208 * clamped)) - 1);
}

/** Thresholds (win% lost) follow lichess's inaccuracy / mistake / blunder cutoffs. */
export function gradeFromLoss(loss: number): Exclude<Grade, "book"> {
  if (loss >= 30) return "blunder";
  if (loss >= 20) return "mistake";
  if (loss >= 10) return "inaccuracy";
  if (loss >= 2) return "good";
  return "best";
}

/**
 * Win% the user gave up. `before` is the engine's best line from the position the user faced
 * (side to move = user); `afterOpponentView` is the eval of the position after the user's move
 * (side to move = opponent), so it is negated back to the user's point of view.
 */
export function lossPercent(before: EngineLine, afterOpponentView: EngineLine): number {
  const best = winPercent(before.cp);
  const actual = winPercent(-afterOpponentView.cp);
  return Math.max(0, best - actual);
}

export const isBad = (g: Grade): boolean => g === "mistake" || g === "blunder";
export const needsAttention = (g: Grade): boolean => g === "inaccuracy" || isBad(g);
