/** Leitner-style spaced repetition. One card = "in this position, play this move". */
export interface Card {
  /** EPD of the position + SAN of the expected move. */
  id: string;
  /** Moves from the starting position that lead to the position. */
  path: string[];
  san: string;
  box: number;
  /** Epoch ms when the card is next due. */
  due: number;
}

export const DAY_MS = 24 * 60 * 60 * 1000;
/** Days until the next review, per box. Box 0 = due again right away. */
export const INTERVAL_DAYS = [0, 1, 3, 7, 16, 35, 90];

export type HintLevel = "arrow" | "origin" | "none";

export function grade(
  existing: Card | undefined,
  base: Pick<Card, "id" | "path" | "san">,
  correct: boolean,
  now: number,
): Card {
  if (existing && correct && existing.due > now) return existing; // not due: no free promotion
  const box = correct ? Math.min((existing?.box ?? 0) + 1, INTERVAL_DAYS.length - 1) : 0;
  return { ...base, box, due: now + (INTERVAL_DAYS[box] ?? 0) * DAY_MS };
}

export const dueCards = (cards: Iterable<Card>, now: number): Card[] =>
  [...cards].filter((c) => c.due <= now).sort((a, b) => a.due - b.due);

/** Hints fade as a card is learned: arrow -> origin square only -> nothing. */
export function hintLevel(card: Card | undefined): HintLevel {
  if (!card || card.box < 2) return "arrow";
  return card.box < 4 ? "origin" : "none";
}
