import { buildDb, type OpeningsDb } from "./db";

let cached: Promise<OpeningsDb> | undefined;

/** Loads and indexes the vendored dataset once, on first use (separate chunk). */
export function loadOpenings(): Promise<OpeningsDb> {
  cached ??= Promise.all([
    import("../vendor/chess-openings/a.tsv?raw"),
    import("../vendor/chess-openings/b.tsv?raw"),
    import("../vendor/chess-openings/c.tsv?raw"),
    import("../vendor/chess-openings/d.tsv?raw"),
    import("../vendor/chess-openings/e.tsv?raw"),
  ]).then((mods) => buildDb(mods.map((m) => m.default)));
  return cached;
}
