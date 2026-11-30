---
trigger: glob
globs: "src/**, wrangler.jsonc, drizzle.config.ts"
description: Applies Cloudflare Workers Static Assets, D1 Drizzle ORM, R2 storage, and workerd runtime constraints when editing application or infrastructure code.
---

- Use `wrangler.jsonc` with `compatibility_date >= 2026-08-04` (Node.js compatibility enabled automatically).
- Keep write-heavy data (sessions, counters, usage logs) in D1 SQLite via Drizzle ORM; do NOT write per-request state to Workers KV (free tier caps at 1,000 writes/day).
- Ensure static assets in `public/` contain zero private or gated files, as asset-first routing serves them without invoking Worker auth middleware.
- Verify uncompressed Worker bundle size remains under 64 MiB via `npx wrangler deploy --dry-run`.
