---
name: cloudflare-edge-ops
description: Configures and debugs Cloudflare Workers Static Assets, wrangler.jsonc, Drizzle D1 migrations, R2 zero-egress storage, and bundle/CPU profiling (<64 MiB uncompressed, <10 ms free CPU). Use for edge deployment, D1 schema changes, or diagnosing Error 1027/1102. Do NOT use for frontend styling.
license: MIT
compatibility: Antigravity, Claude Code, Codex, Cursor
allowed-tools: Bash(python3:*) Bash(npx:*) Bash(npm:*)
metadata:
  version: 1.0.0
  tier: advanced
---

# Cloudflare Edge Ops

Maintains zero-fixed-cost Cloudflare Workers Static Assets + D1 + R2 deployments aligned with 2026 platform limits.

## Workflow
1. Check `wrangler.jsonc` and edge budget via:
   ```bash
   python3 .agents/skills/cloudflare-edge-ops/scripts/check_edge_budget.py
   ```
2. Enforce `references/cf-2026-limits.md` and `references/d1-drizzle-patterns.md`:
   - `compatibility_date >= 2026-08-04` (native `nodejs_compat`).
   - Keep uncompressed Worker upload under **64 MiB** (verify with `npx wrangler deploy --dry-run`).
   - Never store write-heavy session/counter state in Workers KV (1,000 free writes/day); use D1 SQLite via Drizzle ORM.
3. Diagnose Error `1102` (CPU > 10 ms on Free tier) by moving heavy computation to client/WASM or upgrading to $5/mo Workers Paid; diagnose Error `1027` (100K/day Free request cap) by confirming static assets bypass Worker routes.
