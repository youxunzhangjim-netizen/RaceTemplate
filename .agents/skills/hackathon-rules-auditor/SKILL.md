---
name: hackathon-rules-auditor
description: Audits official Devpost, ETHGlobal, or DoraHacks rules to extract eligibility, MIT/OSI license gates, IP assignment red flags, prize-stacking caps, and mandatory disclosures into docs/COMPLIANCE_AUDIT.md. Use before coding any hackathon entry. Do NOT use for code review or SaaS legal pages.
license: MIT
compatibility: Antigravity, Claude Code, Codex, Cursor
metadata:
  version: 1.0.0
  tier: core
---

# Hackathon Rules Auditor

Prevents disqualification and protects post-hackathon Micro-SaaS IP before a single line of product code is written.

## Workflow
1. Read the Rules URL and Target Tracks from `PROJECT_SPEC.md`.
2. Cross-check against `references/devpost-ethglobal-redflags.md` and `references/prize-stacking-matrix.md`.
3. Inspect:
   - **Fresh-Code Rule**: Allowed template/boilerplates vs. prohibited pre-written business logic.
   - **License Requirement**: MIT / Apache-2.0 / OSI-approved open source requirement.
   - **IP Assignment Red Flags**: Flag any clause transferring copyright or demanding exclusive commercial rights.
   - **Submission Gates**: Video max length (typically <= 3 min / 175s), public repo, AI usage disclosure, team roster lock.
4. Write `docs/COMPLIANCE_AUDIT.md` using `templates/compliance-audit.md` with clear `PASS / WARN / BLOCKER` verdicts.
