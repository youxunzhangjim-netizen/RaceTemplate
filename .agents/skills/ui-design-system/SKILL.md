---
name: ui-design-system
description: Queries bundled design-intelligence CSVs via a local BM25 script to generate accessible palettes, typography pairings, and layout rules persisted to docs/design-system/MASTER.md with page overrides. Use when designing UI or building frontend components. Do NOT use for backend APIs or browser E2E testing.
license: MIT
compatibility: Antigravity, Claude Code, Codex, Cursor
allowed-tools: Bash(python3:*)
metadata:
  version: 1.0.0
  tier: core
---

# UI Design System (BM25 + Persisted Master)

Generates high-signal, accessible design systems with minimal token overhead by querying offline CSV tables via BM25 (`k1=1.5, b=0.75`, `MAX_RESULTS=3`).

## Workflow
1. Extract domain keywords from Section 5 of `PROJECT_SPEC.md`.
2. Run the local zero-dependency BM25 search and persist `docs/design-system/MASTER.md`:
   ```bash
   python3 .agents/skills/ui-design-system/scripts/search_design.py "<domain keywords>" --design-system --persist
   ```
3. For specialized sub-views (e.g., `pricing`, `dashboard`), generate page overrides:
   ```bash
   python3 .agents/skills/ui-design-system/scripts/search_design.py "<page keywords>" --design-system --persist --page pricing
   ```
4. Apply the persisted tokens alongside `references/vercel-a11y-100.md` (focus-visible, aria-labels, tabular-nums, prefers-reduced-motion).
