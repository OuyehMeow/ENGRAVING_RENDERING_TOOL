#!/usr/bin/env bash
set -euo pipefail

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
cd "$SCRIPT_DIR"

if ! command -v node >/dev/null 2>&1; then
  echo "[ERROR] Node.js 18+ is required. Install from https://nodejs.org/"
  exit 1
fi

export PORT="${PORT:-8000}"
if [ -z "${ENGRAVING_DATA_DIR:-}" ]; then
  if [ -d "../04_Output" ]; then
    export ENGRAVING_DATA_DIR="../04_Output"
  else
    export ENGRAVING_DATA_DIR="$HOME/pen_ink_references"
  fi
fi

echo "============================================================"
echo "  Engraving Plotter Studio (Mono / CMYK / Spot-Color SVG)"
echo "  Local URL : http://localhost:${PORT}"
echo "  DATA_ROOT : ${ENGRAVING_DATA_DIR}"
echo "  Press Ctrl+C to stop the server."
echo "============================================================"

(
  sleep 1
  if command -v open >/dev/null 2>&1; then
    open "http://localhost:${PORT}" >/dev/null 2>&1 || true
  elif command -v xdg-open >/dev/null 2>&1; then
    xdg-open "http://localhost:${PORT}" >/dev/null 2>&1 || true
  fi
) &

exec node server/server.mjs
