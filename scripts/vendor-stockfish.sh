#!/usr/bin/env bash
# Vendors the Stockfish.js "lite single-threaded" engine (WASM, ~1.8 MB) into public/vendor/stockfish.
# It lives in public/ because the worker script must sit next to its .wasm file under a stable URL.
# Usage: scripts/vendor-stockfish.sh [npm-version]   (default: pinned version below)
set -euo pipefail

VERSION="${1:-19.0.2}"
FLAVOR="lite-single"
DEST="$(cd "$(dirname "$0")/.." && pwd)/public/vendor/stockfish"
TMP="$(mktemp -d)"
trap 'rm -rf "$TMP"' EXIT

curl -fsSL "https://registry.npmjs.org/stockfish/-/stockfish-${VERSION}.tgz" -o "$TMP/sf.tgz"
tar -xzf "$TMP/sf.tgz" -C "$TMP"

MAJOR="${VERSION%%.*}"
rm -rf "$DEST"
mkdir -p "$DEST"
cp "$TMP/package/bin/stockfish-${MAJOR}-${FLAVOR}.js" "$TMP/package/bin/stockfish-${MAJOR}-${FLAVOR}.wasm" "$DEST/"
cp "$TMP/package/Copying.txt" "$DEST/Copying.txt"
# The engine script is CommonJS; this stops Node (tests) from treating it as ESM under our "type": "module".
echo '{ "type": "commonjs" }' > "$DEST/package.json"

cat > "$DEST/VENDORED.md" <<MD
# Stockfish.js (vendored)

- Upstream: https://github.com/nmrugg/stockfish.js (npm: stockfish)
- Version: ${VERSION}, flavor: ${FLAVOR} (single-threaded, lite network)
- License: GPL-3.0 (see Copying.txt)

Update with \`pnpm vendor:stockfish [version]\`.
MD

echo "Vendored stockfish ${VERSION} (${FLAVOR}) into ${DEST}"
