# AI Agent & Micro-SaaS Security Checklist

- Zero secrets in tracked files or client bundles (`VITE_*` must never hold private API keys).
- All webhook endpoints verify cryptographic signatures before mutating D1 entitlements.
- All LLM/external API routes enforce max token/request spend caps and Zod input validation.
- `src/engine/` contains zero external SDK or DOM imports.
- Static files in `public/` contain zero private or gated assets.
