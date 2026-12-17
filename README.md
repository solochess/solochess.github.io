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
```

## Layout

- `src/board/` – `BoardController.ts` (framework-free chessground wrapper) and `Board.tsx` (Solid component). Only these touch `vendor/`.
- `src/chess/` – UI-free game logic (chess.js behind `Game`).
- `src/vendor/` – copied third-party code, excluded from lint/format.
