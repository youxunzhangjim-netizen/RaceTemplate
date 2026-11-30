# RaceTemplate

A reproducible web starter for a solo hackathon project: React + Vite, Cloudflare Workers + Hono, D1 + Drizzle, and Better Auth guest sessions.

這是可重用的網站開發基底。內建功能是文字統計示範；未選定賽事、未整合真實贊助商、未啟用商業收費。它不會產出 PICO 原生 APK。

## Quick start

Requirements: Node.js 24, npm, Python 3.10+, and Git. Run these commands **in the directory containing package.json**:

```bash
npm ci
npm run setup:local
npm run db:migrate:local
npm run sync:agents
npm run verify:baseline
npm run test:integration
npm run dev
```

Open `http://localhost:5173`. The default local auth origin is this URL; keep the dev server on port 5173 or update `.dev.vars` if you deliberately change it. `setup:local` creates a random local auth secret only when `.dev.vars` does not exist; it preserves existing settings and does not print the secret.

`test:integration` starts and stops its own local test server. Keep port 5173 free before running it, then start `npm run dev` after the checks finish.

`db:migrate:local` prepares the local D1 auth tables. Sample engine inputs are bundled fixtures; there is no pretend database seed command. The all-zero D1 ID in `wrangler.jsonc` is for local configuration only. Create a real D1 database and replace it before a remote deployment. Remote secrets and auth URLs must be configured separately.

## What this baseline provides

- A deterministic, validated sample engine with regression tests.
- A real anonymous guest-session flow and explicit D1 migration.
- Clear loading and error states; no claim that a guest session exists before it does.
- Explicit `/api/*` Worker routing.
- Adapter boundaries for a future sponsor, storage, and billing integration.
- Incomplete commercial routes fail closed. Payment credentials alone cannot enable checkout or paid access.
- A committed dependency lockfile and separate baseline, submission, and commercial checks.

The sample engine counts whitespace-separated words and string length. Its example score is not a scientific complexity metric or an LLM token count. Replace it with a domain-specific engine in each derived project.

## Verification commands

| Command | Scope |
| --- | --- |
| `npm run sync:agents` | Validate supplied skills and create/update the Claude skill mirror |
| `npm run sync:check` | Static skill checks, plus mirror consistency when present |
| `npm run typecheck` | TypeScript |
| `npm run test` | Executable tests under `tests/` |
| `npm run test:integration` | Local HTTP integration checks; starts and stops the test server |
| `npm run build` | Client and Worker build |
| `npm run bundle:check` | Wrangler deployment dry-run; no publication |
| `npm run verify:baseline` | Baseline checks and build sequence |
| `npm run verify:all` | Alias for the baseline scope, not all possible product checks |
| `npm run verify:submission` | Event-specific metadata/evidence checks; unconfigured templates must fail |
| `npm run verify:saas` | Commercial readiness; expected to fail while production is unimplemented |

See [actual verification results](docs/BASELINE_VERIFICATION.md). Local results do not imply that GitHub Actions or a remote deployment has passed.

## Start an actual competition entry

1. Read the event's official rules and resolve eligibility, development-period, reuse, AI-disclosure, licensing, and submission requirements.
2. Use this repository as a GitHub template to create a **separate product repository**.
3. Fill the six sections in `PROJECT_SPEC.md`; replace the baseline `.spec/current/` plan with that product's specification.
4. Implement one complete user journey and one necessary real integration.
5. Record genuine evidence. File presence, request IDs generated locally, and mocked tests are not live sponsor proof.
6. Submit the required website/APK/build, source, video, and disclosures. Freeze and retain the exact submitted artifacts as required by that event.

[GitHub setup instructions (繁體中文)](docs/GITHUB_SETUP_ZH.md) · [Event shortlist checked 2026-11-30](docs/EVENT_SHORTLIST_2026-11-30.md) · [Additional event checks](docs/EVENT_ADDITIONAL_2026-11-30.md)

A 175-second video is only a template convention. BurHacks and Open Agentic Web have shorter video requirements; other events differ. Public source and MIT are not universal competition requirements. Keep an honest record of what existed before a competition and what you developed during it.

## Commercialization after the event

The payment interfaces are extension points. Before enabling live billing, implement and verify account flows, checkout, official webhook verification, replay/idempotency controls, entitlement storage, renewals/cancellation/refund behavior, and server-side access limits. Add product-specific pricing, policies, support, observability, and operating budgets. Select one provider initially.

`APP_MODE=microsaas_prod` deliberately returns an unavailable state in this baseline. It is not a one-setting SaaS launch. R2 is optional and is not provisioned by default. Sponsor endpoints and API keys are empty until a derived project selects and implements a real provider.

## AI workflow material

The original eleven skills in `.agents/skills/` are supplied as workflow references. This maintenance pass does not claim to have tested every host integration in Codex, Claude Code, Cursor, and Antigravity. A skill file is not a running tool. The original hooks use lightweight checks and do not provide a complete security boundary. The original skill-local preflight/recording scripts remain limited; use the root verification commands above and actual end-to-end evidence.

## License and provenance

The supplied template has an MIT license. Preserve its notice. This repository is a template baseline, not evidence that its code was newly written during a future event. A future private commercial module requires a deliberate licensing/repository design; merely labeling a directory "open core" does not change the root license.
