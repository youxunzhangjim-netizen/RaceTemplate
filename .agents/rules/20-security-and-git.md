---
trigger: model_decision
description: Security guardrails for secret handling, AI spend caps, and fresh-code Conventional Commits hygiene during hackathon sprints and SaaS releases.
---

- Never write secrets, API keys, or private keys into tracked files; store local secrets in `.dev.vars` and document placeholders in `.env.example`.
- Enforce explicit token/spend caps and Zod validation on every AI or external API call.
- Commit small, verified units using Conventional Commits (`feat:`, `fix:`, `test:`, `docs:`, `chore:`) to preserve authentic fresh-code Git cadence.
