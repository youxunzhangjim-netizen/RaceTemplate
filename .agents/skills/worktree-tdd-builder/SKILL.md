---
name: worktree-tdd-builder
description: Executes dependency-ordered wave tasks in isolated Git worktrees enforcing test-first Vitest development for src/engine/, adapter wiring, and atomic Conventional Commits. Use when implementing planned features from .spec/changes/. Do NOT use for initial brainstorming or final submission packaging.
license: MIT
compatibility: Antigravity, Claude Code, Codex, Cursor
allowed-tools: Bash(git:*) Bash(npm:*) Bash(python3:*)
metadata:
  version: 1.0.0
  tier: core
---

# Worktree TDD Builder

Executes parallel implementation waves with strict hexagonal boundaries and Iron-Law verification.

## Workflow
1. Read `.spec/changes/mvp/tasks.md` and confirm module ownership per wave to avoid merge conflicts.
2. Create isolated worktrees using `scripts/manage_worktree.py` (or native `claude -w <wave>` / Antigravity `/swarm`):
   ```bash
   python3 .agents/skills/worktree-tdd-builder/scripts/manage_worktree.py create wave1-engine
   ```
3. Enforce TDD (`references/iron-laws-tdd.md`):
   - For `src/engine/`, write failing Vitest assertions in `tests/engine/` FIRST, run `npm run test` to confirm red, implement minimal pure TS code, and confirm green.
   - If a bug appears, follow `references/systematic-debugging.md` (reproduce -> isolate root cause -> write regression test -> fix).
4. Before committing or claiming completion, run `npm run typecheck && npm run test` and inspect actual stdout.
5. Commit atomic units with Conventional Commits (`feat(engine): ...`, `test(engine): ...`).
