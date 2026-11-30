---
name: saas-commercializer
description: Converts a frozen hackathon repo into a commercial Micro-SaaS by configuring Open-Core isolation, switching APP_MODE=microsaas_prod, wiring Polar.sh (@polar-sh/better-auth) or Paddle Billing webhooks, generating MoR underwriting legal pages (/pricing, /terms, /privacy, /refund), PostHog events, and /llms.txt. Use post-hackathon to launch paid commercialization. Do NOT use during active hackathon judging.
license: MIT
compatibility: Antigravity, Claude Code, Codex, Cursor
allowed-tools: Bash(python3:*) Bash(npm:*)
metadata:
  version: 1.0.0
  tier: advanced
---

# Micro-SaaS Commercializer (Post-Lemon Squeezy 2026 Playbook)

Transitions a tagged hackathon repository (`v1.0-hackathon`) into a live Merchant of Record Micro-SaaS with Polar.sh (default) or Paddle Billing.

## Workflow
1. Confirm `v1.0-hackathon` is tagged and judging is finalized. Set up Open-Core separation if keeping commercial paywall features in a private repo while consuming MIT `src/engine/`.
2. Switch `APP_MODE=microsaas_prod` and select `BILLING_PROVIDER=polar` (see `references/polar-better-auth-guide.md`) or `paddle` (see `references/paddle-underwriting-checklist.md`). Never use Lemon Squeezy (closed to new signups Nov 16, 2026; sunsetting Mar 31, 2027).
3. Verify all MoR domain underwriting pages (`/pricing`, `/terms`, `/privacy`, `/refund`) using `templates/legal-pages/` with exact legal entity name, support email, 14-90 day refund window, and MoR reseller disclosure.
4. Configure `/llms.txt` per `references/llms-txt-v2-spec.md`, plus Cloudflare Web Analytics and selective PostHog funnel events.
5. Run the automated commercial launch gate:
   ```bash
   python3 scripts/verify-saas-launch.py
   ```
