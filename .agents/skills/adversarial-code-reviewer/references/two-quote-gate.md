# Two-Quote Verification Gate

A `FAIL` finding is ONLY valid if it provides:
1. **Quote A (Code/Doc Evidence)**: Verbatim snippet with exact `path:line`.
2. **Quote B (Execution Evidence)**: Verbatim output from a command (`npm run test`, `git grep`, `wrangler deploy --dry-run`, or live probe).
