---
name: skill-quality-auditor
description: Validates repository Agent Skills against agentskills.io schema (skills-ref), enforces the 500-line body limit, maps trigger collisions across all skills, and runs Windows/UTF-8 script compatibility checks. Use when adding or modifying skills inside .agents/skills/. Do NOT use for auditing application source code.
license: MIT
compatibility: Antigravity, Claude Code, Codex, Cursor
allowed-tools: Bash(python3:*)
metadata:
  version: 1.0.0
  tier: advanced
---

# Skill Quality Auditor

Maintains portfolio-wide hygiene across all `.agents/skills/` packages to prevent trigger territory theft and cross-OS breakage.

## Workflow
1. Run the portfolio auditor script:
   ```bash
   python3 .agents/skills/skill-quality-auditor/scripts/audit_skills_portfolio.py
   ```
2. Review the generated collision map, frontmatter schema checks (`references/agentskills-spec-checklist.md`), 500-line body limit, and Windows/UTF-8 script safety checks (rejecting Unix-only `select.select` on pipes or missing `encoding="utf-8"`).
3. Design or update eval queries in `templates/skill-evals.json` (positive should-trigger + negative should-not-trigger cases, targeting >90% trigger accuracy).
