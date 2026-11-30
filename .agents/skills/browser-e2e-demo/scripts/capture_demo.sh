#!/usr/bin/env bash
set -euo pipefail
URL="${1:-http://localhost:5173}"
OUT_DIR="artifacts/demo-capture"
mkdir -p "$OUT_DIR"

if ! command -v agent-browser >/dev/null 2>&1; then
  echo "INFO: agent-browser CLI not installed. Install with: npm i -g agent-browser"
  exit 0
fi

agent-browser set viewport 1440 900
agent-browser open "$URL"
agent-browser snapshot -i -c -d 3
agent-browser screenshot --if-changed "$OUT_DIR/desktop.png"
agent-browser set viewport 390 844
agent-browser screenshot --if-changed "$OUT_DIR/mobile.png"
agent-browser close
echo "Captured desktop & mobile screenshots in $OUT_DIR"
