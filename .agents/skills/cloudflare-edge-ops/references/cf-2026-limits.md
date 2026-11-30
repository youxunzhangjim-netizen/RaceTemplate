# Cloudflare 2026 Edge Quotas & Limits Reference

- **Worker Bundle Limit**: 64 MiB uncompressed on BOTH Free and Paid plans (unified Sept 4, 2026).
- **Workers Static Assets**: Unlimited free static requests & bandwidth across all plans.
- **Workers Free Dynamic**: 100,000 requests/day, 10 ms CPU/invocation (Error 1102 if exceeded; Error 1027 on daily cap).
- **D1 Free**: 5M row reads/day, 100K row writes/day, 5 GB storage.
- **R2 Free**: 10 GB storage, 1M Class A writes/mo, 10M Class B reads/mo, $0 egress.
- **KV Free**: 100K reads/day, **1,000 writes/day** — do NOT use for sessions or counters.
