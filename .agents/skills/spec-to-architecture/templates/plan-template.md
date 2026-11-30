# Hexagonal Architecture Plan

## Module Boundaries
- `src/engine/`: Pure TypeScript + Zod only.
- `src/adapters/contracts.ts`: Interfaces for sponsor, storage, AI, and billing.
- `src/adapters/hackathon/`: Live sponsor implementations.
- `src/adapters/production/`: Cloudflare R2/D1 + Polar.sh / Paddle Billing.

## Data Model (`src/db/schema.ts`)
- Write-heavy tables stored in Cloudflare D1 (never Workers KV).

## Risk & Spend Caps
- Max tokens / API spend guardrails:
