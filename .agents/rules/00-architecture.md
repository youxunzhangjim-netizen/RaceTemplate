---
trigger: always_on
description: Enforces hexagonal core isolation, adapter-based sponsor decoupling, and dual-mode runtime boundaries across hackathon and commercial SaaS modes.
---

- Never import Cloudflare, AWS, Google Cloud, Polar, Paddle, or Web3 SDKs inside `src/engine/`.
- All external integrations must implement an interface in `src/adapters/contracts.ts`.
- Never fabricate live API responses or mock sponsor calls inside `APP_MODE=hackathon_demo` production demo paths.
- Keep `AGENTS.md` concise (<120 lines) as the single source of truth; place detailed procedures inside `.agents/skills/*/SKILL.md`.
