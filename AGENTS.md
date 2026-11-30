# AGENTS.md — One-Fish-Two-Meals Engineering Charter

## Repository Purpose
This repository provides a verified local web baseline on Cloudflare Workers Static Assets + Hono + Vite + Drizzle D1 + Better Auth. `APP_MODE=hackathon_demo` runs a sample application; `APP_MODE=microsaas_prod` is deliberately unavailable until a derived project implements and verifies commercial behavior. Event compliance, operating costs, and delivery schedules must be established for each project.

## Non-Negotiable Architectural Invariants
1. **Hexagonal Core Isolation**: Keep 100% of domain math, parsers, and rules in `src/engine/` with ZERO imports from React, DOM, cloud SDKs, or Web3 SDKs.
2. **Adapter Pattern**: Wrap all hackathon sponsor SDKs and commercial billing/storage services behind `src/adapters/contracts.ts`, selected solely via `APP_MODE` and `APP_PROFILE`.
3. **Demo Access**: In `hackathon_demo`, establish a real Better Auth anonymous session automatically; show a recoverable error if it fails. Label bundled deterministic sample fixtures honestly.
4. **Type Safety & Validation**: TypeScript `strict: true`. Validate all API inputs, webhooks, and external payloads with `zod`. Never silence errors with empty catch blocks.
5. **Cloudflare Edge Discipline**: Store application relational state in D1. Keep static assets decoupled from Worker routes. Inspect the compressed Worker size with `wrangler deploy --dry-run` and check current account limits before deployment; a local build does not establish remote capacity or cost.
6. **Zero Secrets in Git**: Never hardcode keys, tokens, or private keys. Use `.env.example` placeholders and `.dev.vars` locally.

## Engineering Discipline (Iron Laws)
- **Plan Before Multi-File Edits**: Read `PROJECT_SPEC.md` and write/update `.spec/current/` before coding.
- **TDD for `src/engine/`**: Write failing Vitest assertions for domain logic before writing engine code.
- **Fresh Verification Evidence**: Never claim a task is complete without executing `npm run typecheck`, `npm run test`, and `npm run build` and inspecting actual output.
- **Fresh-Code Git Hygiene**: Commit atomic, semantic Conventional Commits (`feat:`, `fix:`, `test:`, `docs:`) after every verified unit. Never squash into a single final-day commit.

## Standard Commands
- Sync cross-agent skills: `npm run sync:agents`
- Typecheck & Unit Tests: `npm run typecheck && npm run test`
- Local Edge Dev (workerd): `npm run dev`
- Build & Bundle Check: `npm run build && npx wrangler deploy --dry-run`
- Local baseline: `npm run verify:baseline`
- Real local D1 and HTTP sessions: `npm run test:integration`
- Event-specific evidence: `npm run verify:submission`
- Commercial readiness: `npm run verify:saas`

## Skill Routing
Procedures live in `.agents/skills/*/SKILL.md` (loaded progressively on demand). Do not duplicate skill procedures here.
