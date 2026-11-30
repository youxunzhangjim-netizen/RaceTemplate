---
name: sponsor-adapter-verifier
description: Executes real sandbox or testnet round-trip probes against every targeted sponsor SDK adapter in src/adapters/hackathon/, recording verbatim proof outputs in docs/INTEGRATION_PROOF.md and drafting docs/sponsor-feedback.md for DX feedback bounties. Use after sponsor adapters are implemented. Do NOT use for mocked unit tests.
license: MIT
compatibility: Antigravity, Claude Code, Codex, Cursor
allowed-tools: Bash(python3:*) Bash(npm:*)
metadata:
  version: 1.0.0
  tier: advanced
---

# Sponsor Adapter Verifier

Proves deep, real sponsor SDK execution (zero fake wrappers) and captures structured Developer Experience (DX) feedback for feedback bounties.

## Workflow
1. Run `python3 .agents/skills/sponsor-adapter-verifier/scripts/probe_adapters.py` to inventory all adapters under `src/adapters/hackathon/` and check live configuration.
2. Execute a real sandbox or testnet round-trip against each target sponsor endpoint.
3. Record sanitized HTTP status codes, request/tx IDs, explorer links, and exact `file:Lstart-Lend` references into `docs/INTEGRATION_PROOF.md` using `templates/integration-proof.md`.
4. Draft `docs/sponsor-feedback.md` using `templates/sponsor-feedback.md` and `references/dx-bounty-rubric.md` (onboarding time, doc gaps, reproducible errors, concrete improvement suggestions).
