#!/usr/bin/env bash
# Vendors the lichess chess-openings dataset (TSV files + COPYING) into src/vendor/chess-openings.
# Usage: scripts/vendor-openings.sh [git-ref]   (default: pinned commit below)
set -euo pipefail

REF="${1:-48a8c0e733facfdc9a3723fe882e51ec28014074}"
BASE="https://raw.githubusercontent.com/lichess-org/chess-openings/${REF}"
DEST="$(cd "$(dirname "$0")/.." && pwd)/src/vendor/chess-openings"
TMP="$(mktemp -d)"
trap 'rm -rf "$TMP"' EXIT

for f in a b c d e; do curl -fsSL "${BASE}/${f}.tsv" -o "$TMP/${f}.tsv"; done
curl -fsSL "${BASE}/COPYING.txt" -o "$TMP/COPYING.txt"

rm -rf "$DEST"
mkdir -p "$DEST"
cp "$TMP"/*.tsv "$TMP/COPYING.txt" "$DEST/"

cat > "$DEST/VENDORED.md" <<MD
# chess-openings (vendored)

- Upstream: https://github.com/lichess-org/chess-openings
- Ref: ${REF}
- License: CC0 1.0 public domain (see COPYING.txt)
- Files: a.tsv .. e.tsv, columns \`eco\`, \`name\`, \`pgn\`

Update with \`pnpm vendor:openings [git-ref]\`.
MD

echo "Vendored chess-openings @ ${REF} into ${DEST}"
