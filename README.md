# Solochess

Browser-only chess training, built with Solid.js + Vite. Deployed to GitHub Pages on every push to `main`.
Licensed GPL-3.0 (it bundles [chessground](https://github.com/lichess-org/chessground), vendored in `src/vendor/`).

Requires [pnpm](https://pnpm.io/installation) (npm/yarn are blocked).

```sh
pnpm install     # install dependencies
pnpm dev         # dev server, http://localhost:5173
pnpm build       # typecheck + production build into dist/
pnpm preview     # serve the production build, http://localhost:4173
pnpm typecheck   # TypeScript check only
pnpm test        # unit tests (vitest); `pnpm test:watch` to watch
pnpm lint        # Biome lint + format check; `pnpm format` to auto-fix
pnpm vendor:chessground [version]   # re-vendor chessground
pnpm vendor:openings [git-ref]      # re-vendor the lichess openings dataset
pnpm vendor:stockfish [version]     # re-vendor the Stockfish WASM engine (public/vendor/stockfish)
```

## Layout

- `src/board/` – `BoardController.ts` (framework-free chessground wrapper) and `Board.tsx` (Solid component). Only these touch `vendor/`.
- `src/chess/` – UI-free game logic (chess.js behind `Game`).
- `src/engine/` – UCI client over a Web Worker running Stockfish, plus move grading (`judge.ts`).
- `src/practice/` – a game against the computer: book-then-engine opponent, per-move judging.
- `src/tabs/`, `src/mistakes/` – study tabs and the mistake log, persisted in `localStorage`.
- `src/openings/` – openings data (index built from the vendored TSVs) and spaced-repetition helpers.
- `src/features/` – Practice (tabs + game) and Explore screens.
- `src/vendor/` – copied third-party code, excluded from lint/format.
