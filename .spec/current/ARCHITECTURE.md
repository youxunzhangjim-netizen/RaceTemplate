# RaceTemplate architecture

- `src/engine/`: deterministic TypeScript and Zod contracts.
- `src/server/`: Hono routes, mode/session checks, HTTP error translation.
- `src/lib/auth.ts`: Better Auth backed by explicit Drizzle schema.
- `src/db/`: auth/application tables and versioned D1 migrations; static fixtures are identified as fixtures.
- `src/adapters/`: external provider boundaries; missing and failed integrations remain unavailable.
- `src/client/`: sample workspace with loading, error, and readiness states.
- `scripts/`: portable baseline verification and separate event-readiness checks.

## Boundaries

The web starter does not produce a PICO APK. A native PICO project needs a separate native build and SDK integration even if it shares mathematical specifications. A competition and sponsor are selected in a derived project, not hardcoded into this reusable template.

## Environment separation

Local secrets stay in `.dev.vars`. Public status endpoints expose only sanitized readiness. Demo users do not receive commercial entitlements. Production engine access remains blocked until the account and entitlement requirements are implemented.
