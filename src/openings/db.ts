import { Game, normSan } from "../chess/game";

export interface OpeningLine {
  eco: string;
  name: string;
  family: string;
  /** Normalized SAN moves from the starting position. */
  sans: string[];
}

export interface Family {
  name: string;
  lines: OpeningLine[];
}

export interface OpeningsDb {
  lines: OpeningLine[];
  /** Families sorted by name; each family's lines are sorted shortest first. */
  families: Family[];
  /** Position (EPD) -> opening that ends exactly there. Handles transpositions. */
  names: Map<string, { eco: string; name: string }>;
  /** Position (EPD) -> book continuations (SAN). */
  moves: Map<string, string[]>;
  /** Lines that could not be replayed (should be 0). */
  skipped: number;
}

const familyOf = (name: string): string => name.split(":")[0]?.trim() ?? name;

/** "1. e4 e5 2. Nf3" -> ["e4", "e5", "Nf3"] */
export function parsePgnMoves(pgn: string): string[] {
  return pgn
    .split(/\s+/)
    .filter((t) => t && !/^\d+\.(\.\.)?$/.test(t))
    .map((t) => normSan(t.replace(/^\d+\.(\.\.)?/, "")));
}

export function parseTsv(text: string): OpeningLine[] {
  const lines: OpeningLine[] = [];
  for (const row of text.split("\n").slice(1)) {
    const [eco, name, pgn] = row.split("\t");
    if (!eco || !name || !pgn) continue;
    lines.push({ eco, name, family: familyOf(name), sans: parsePgnMoves(pgn) });
  }
  return lines;
}

interface TrieNode {
  children: Map<string, TrieNode>;
  ends: OpeningLine[];
}

/**
 * Builds lookup structures from raw TSV files. Lines are merged into a trie by move
 * order, then replayed once (each node costs one move) to key everything by position.
 */
export function buildDb(tsvTexts: string[]): OpeningsDb {
  const lines = tsvTexts.flatMap(parseTsv);

  const root: TrieNode = { children: new Map(), ends: [] };
  for (const line of lines) {
    let node = root;
    for (const san of line.sans) {
      let next = node.children.get(san);
      if (!next) {
        next = { children: new Map(), ends: [] };
        node.children.set(san, next);
      }
      node = next;
    }
    node.ends.push(line);
  }

  const names: OpeningsDb["names"] = new Map();
  const moves: Map<string, Set<string>> = new Map();
  const bad = new Set<OpeningLine>();
  const game = new Game();

  const visit = (node: TrieNode): void => {
    const epd = game.epd();
    let set = moves.get(epd);
    for (const [san, child] of node.children) {
      if (!game.playSan(san)) {
        for (const l of collect(child)) bad.add(l);
        continue;
      }
      if (!set) {
        set = new Set();
        moves.set(epd, set);
      }
      set.add(san);
      const first = child.ends[0];
      if (first && !names.has(game.epd()))
        names.set(game.epd(), { eco: first.eco, name: first.name });
      visit(child);
      game.undo();
    }
  };
  visit(root);

  const good = lines.filter((l) => !bad.has(l));
  const byFamily = new Map<string, OpeningLine[]>();
  for (const l of good) {
    const list = byFamily.get(l.family);
    if (list) list.push(l);
    else byFamily.set(l.family, [l]);
  }
  const families = [...byFamily]
    .map(([name, ls]) => ({ name, lines: ls.sort((a, b) => a.sans.length - b.sans.length) }))
    .sort((a, b) => a.name.localeCompare(b.name));

  return {
    lines: good,
    families,
    names,
    moves: new Map([...moves].map(([k, v]) => [k, [...v]])),
    skipped: bad.size,
  };
}

function collect(node: TrieNode): OpeningLine[] {
  return [...node.ends, ...[...node.children.values()].flatMap(collect)];
}
