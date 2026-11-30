@AGENTS.md

## Claude Code Local Notes
- Use `context: fork` or isolated `claude -w <feature>` worktrees for parallel module builds.
- Shared skills are synced into `.claude/skills/` via `python3 scripts/sync-agents.py`.
