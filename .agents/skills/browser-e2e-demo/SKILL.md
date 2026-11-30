---
name: browser-e2e-demo
description: Drives headless Chromium via agent-browser (snapshot -i and @e refs) or Antigravity Browser Subagent to run golden-path E2E assertions, capture responsive screenshots, and record cursor-annotated demo videos transpiled with ffmpeg. Use for live UI QA or demo video capture. Do NOT use for pure unit tests.
license: MIT
compatibility: Antigravity, Claude Code, Codex, Cursor
allowed-tools: Bash(python3:*) Bash(npx:*) Bash(agent-browser:*) Bash(ffmpeg:*)
metadata:
  version: 1.0.0
  tier: core
---

# Browser E2E & Demo Capture

Low-token end-to-end verification and real screen capture for hackathon submissions.

## Workflow
1. Launch local Cloudflare preview cleanly via `scripts/with_server.py`:
   ```bash
   python3 .agents/skills/browser-e2e-demo/scripts/with_server.py --server "npm run dev" --port 5173 --cmd "bash .agents/skills/browser-e2e-demo/scripts/capture_demo.sh http://localhost:5173"
   ```
2. Follow the low-token `agent-browser` loop (`references/agent-browser-refs.md`):
   - `agent-browser open <URL>`
   - `agent-browser snapshot -i -c -d 3` (only interactive `@e` refs)
   - Fill/click `@e` refs to run the 30-second golden path
   - `agent-browser screenshot --if-changed artifacts/demo-capture/desktop.png`
3. Record cursor-annotated 30 fps video (`agent-browser record start --cursor ./artifacts/demo-capture/demo-raw.webm`) and transpile to MP4 with `ffmpeg`.
4. Confirm zero browser console errors and verify both Desktop (`1440x900`) and Mobile (`390x844`) viewports.
