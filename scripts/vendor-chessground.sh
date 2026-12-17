#!/usr/bin/env bash
# Vendors chessground's TypeScript sources + CSS from the npm tarball into src/vendor/chessground.
# Usage: scripts/vendor-chessground.sh [version]   (default: pinned version below)
# Re-run after bumping VERSION, then review `git diff src/vendor` (local patches are marked `LOCAL:`).
set -euo pipefail

VERSION="${1:-9.2.1}"
DEST="$(cd "$(dirname "$0")/.." && pwd)/src/vendor/chessground"
TMP="$(mktemp -d)"
trap 'rm -rf "$TMP"' EXIT

curl -fsSL "https://registry.npmjs.org/chessground/-/chessground-${VERSION}.tgz" -o "$TMP/cg.tgz"
tar -xzf "$TMP/cg.tgz" -C "$TMP"

rm -rf "$DEST"
mkdir -p "$DEST/assets"
cp "$TMP"/package/src/*.ts "$DEST/"
cp "$TMP"/package/assets/*.css "$DEST/assets/"
cp "$TMP/package/LICENSE" "$DEST/LICENSE"

cat > "$DEST/VENDORED.md" <<MD
# chessground (vendored)

- Upstream: https://github.com/lichess-org/chessground
- Version: ${VERSION} (from the npm tarball)
- License: GPL-3.0-or-later (see LICENSE)

Do not edit by hand without a \`LOCAL:\` comment. Update with \`pnpm vendor:chessground [version]\`.
MD

echo "Vendored chessground ${VERSION} into ${DEST}"
