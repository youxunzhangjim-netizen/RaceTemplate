---
name: adversarial-code-reviewer
description: Performs a fresh-context blind security, prompt-injection, spending-cap, and diff audit enforcing a Two-Quote Verification Gate (verbatim code line plus reproduced evidence required for every FAIL). Use before merging major branches, tagging submissions, or enabling live payments. Do NOT rewrite code directly.
license: MIT
compatibility: Antigravity, Claude Code, Codex, Cursor
metadata:
  version: 1.0.0
  tier: advanced
---

# Adversarial Code Reviewer (Two-Quote Verification Gate)

Executes an unbiased, read-only audit in a fresh context window to catch security leaks, fake sponsor wrappers, and architectural drift.

## Workflow
1. Inspect the full `git diff` (or target branch) without assuming the author's intent.
2. Audit against `references/ai-agent-security-checklist.md`:
   - Hardcoded secrets, unvalidated webhook payloads, missing Zod schemas, missing AI spend/token caps, or `src/engine/` importing external SDKs.
3. Enforce `references/two-quote-gate.md`:
   - Every `FAIL` finding MUST cite **two verbatim quotes**: (1) the exact offending file/line quote, AND (2) reproduced command/test/grep evidence.
   - Any unsubstantiated claim without both quotes is invalid and must be discarded or verified.
4. Output a structured audit report (`PASS` / `FAIL` per category). Do NOT edit application source files directly.
