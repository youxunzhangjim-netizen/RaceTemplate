# agent-browser Low-Token Command Cheatsheet

- `agent-browser open <url>` — Navigate to target page.
- `agent-browser snapshot -i -c -d 3` — Compact interactive snapshot with `@e1`, `@e2` refs (drastically reduces context vs full Playwright MCP accessibility dumps).
- `agent-browser fill @e1 "text"` / `agent-browser click @e2` — Interact via stable snapshot refs.
- `agent-browser screenshot --if-changed out.png` — Skip identical frame transfers.
- `agent-browser record start --cursor ./artifacts/demo-capture/demo-raw.webm` — 30 fps cursor-annotated recording (requires `ffmpeg` in PATH).
