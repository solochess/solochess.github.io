<div align="center">

# ♟️ Solochess

**Practise chess openings by actually playing them. Free, open source, runs entirely in your browser.**

[![Play now](https://img.shields.io/badge/play-solochess.github.io-2d6a4f?style=for-the-badge)](https://solochess.github.io)

[![Deploy](https://github.com/solochess/solochess.github.io/actions/workflows/deploy.yml/badge.svg)](https://github.com/solochess/solochess.github.io/actions/workflows/deploy.yml)
[![License: GPL-3.0](https://img.shields.io/badge/license-GPL--3.0-blue.svg)](LICENSE)
[![No backend](https://img.shields.io/badge/backend-none-lightgrey.svg)](#how-it-works)

<a href="https://solochess.github.io">
  <img src="docs/practice-screenshot.webp" alt="Solochess practice screen: a board, the recognised opening, per-move feedback and the move list" width="720">
</a>

</div>

## What is it?

Pick a side, play a move, and the computer answers. Every move you make is checked by Stockfish, so you know right away whether it was fine or a mistake, and why. Your mistakes are saved so you can come back to them later.

No account, no install, no server. Open the page and play.

## Who is it for?

Club players, roughly **800 to 1500 Elo**, who understand the game and want to get better at the opening without memorising a library of books. You don't need to learn every line. You just need reps: lots of short games where you reach good positions, learn from the bad ones, and start recognising the patterns.

## Why we built it

Opening study usually means memorisation, and memorisation fades. What sticks is playing positions, getting feedback, and repeating the ones you got wrong. Some sites do this well, but they are paid or closed. Solochess is the free, open version: nothing is locked away and there is nothing to sign up for.

## What you can do

- **Practise in tabs.** Each tab is its own study session, like chats in an AI assistant. Start a new tab for each opening you're curious about. Choose White or Black at the start.
- **Play real games.** The computer follows known opening theory while it can, then plays on with Stockfish at a beginner-friendly strength.
- **Get honest feedback.** Every move is graded: book move, best, good, inaccuracy, mistake or blunder. Good and OK moves stay quiet, so only the important moments stand out.
- **Try again.** After a mistake or blunder you can take the move back, peek at the better move, or carry on.
- **See which opening you're in.** The 3,800+ named openings from Lichess are recognised live, even when you reach a position by a different move order.
- **Explore the theory.** Browse openings by family, see the book moves and the names of the variations they lead to.
- **Your language, your theme.** Language and light/dark mode based on system preferences. Check [docs/TRANSLATING.md](docs/TRANSLATING.md) to learn how to contribute to adding your language.
- **Keep your progress.** Tabs and mistakes are saved in your browser (`localStorage`). Nothing leaves your device.

Coming next: a "fix my mistakes" queue with spaced repetition, and a theory review of finished games.

## How it works

Everything runs client-side as a static site on GitHub Pages:

- [Solid.js](https://www.solidjs.com) + [Vite](https://vite.dev) for the app.
- [Chessground](https://github.com/lichess-org/chessground) (Lichess's board) for the board UI.
- [chess.js](https://github.com/jhlywa/chess.js) for the rules.
- [Stockfish](https://github.com/nmrugg/stockfish.js) compiled to WebAssembly, in a Web Worker, for the opponent and for judging your moves.
- The [Lichess chess-openings](https://github.com/lichess-org/chess-openings) dataset (CC0) for opening names and book moves.

Third-party code and data are vendored in the repo (`src/vendor/`, `public/vendor/`), each with its version and license, and can be updated with the `pnpm vendor:*` scripts.

## Run it locally

Requires [pnpm](https://pnpm.io/installation) (npm and yarn are blocked) and the Node version in `.node-version`.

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
pnpm vendor:stockfish [version]     # re-vendor the Stockfish WASM engine
```

Pushes to `main` are tested and deployed automatically by GitHub Actions.

### Project layout

- `src/board/`: `BoardController.ts` (framework-free chessground wrapper) and `Board.tsx` (Solid component). Only these touch `vendor/`.
- `src/chess/`: UI-free game logic (chess.js behind `Game`).
- `src/engine/`: UCI client over a Web Worker running Stockfish, plus move grading (`judge.ts`).
- `src/practice/`: a game against the computer, with a book-then-engine opponent and per-move judging.
- `src/tabs/`, `src/mistakes/`: study tabs and the mistake log, persisted in `localStorage`.
- `src/openings/`: openings data (index built from the vendored TSVs) and spaced-repetition helpers.
- `src/features/`: the Practice, Explore and Settings screens.
- `src/i18n/`: translations (`locales/*.json`) and language detection.
- `src/settings/`: theme preference (auto / light / dark).
- `src/vendor/`: copied third-party code, excluded from lint and format.

## Contributing

Issues and pull requests are welcome. Want to translate Solochess? See [docs/TRANSLATING.md](docs/TRANSLATING.md). Run `pnpm lint && pnpm test && pnpm build` before opening one.

## License

[GPL-3.0](LICENSE). Chessground and Stockfish are GPL-3.0 too, and the openings data is CC0.
