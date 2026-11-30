---
name: submission-packager
description: Compiles judge-first README.md with Quick-Start card and Bounty line-number map, generates a strictly under-175-second demo narration script (docs/DEMO_SCRIPT_175S.md), and runs pre-flight Gitleaks and Git freshness checks. Use when preparing final hackathon submission deliverables. Do NOT use for post-event SaaS billing setup.
license: MIT
compatibility: Antigravity, Claude Code, Codex, Cursor
allowed-tools: Bash(python3:*) Bash(npm:*) Bash(git:*)
metadata:
  version: 1.0.0
  tier: core
---

# Submission Packager

Assembles zero-disqualification hackathon deliverables optimized for 1-to-5-minute judging windows.

## Workflow
1. Run `python3 .agents/skills/submission-packager/scripts/preflight_submit.py` to verify `LICENSE`, `docs/INTEGRATION_PROOF.md`, and Git commit cadence.
2. Update root `README.md` from `templates/readme-judge.md` with:
   - Live Worker preview URL (anonymous guest mode enabled)
   - Public demo video link (strictly <= 175s)
   - Exact file path + line numbers for every target track & sponsor bounty
   - AI Usage & Responsible AI Disclosure
3. Generate `docs/DEMO_SCRIPT_175S.md` from `templates/demo-script-175s.md` strictly capped at 2m 55s (175 seconds).
4. Run `npm run verify:all`, then tag the frozen submission commit: `git tag v1.0-hackathon`.
