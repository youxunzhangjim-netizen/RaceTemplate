# Hexagonal Dual-Mode Patterns

- **Dependency Inversion**: Domain logic never imports SDKs. Adapters implement interfaces in `src/adapters/contracts.ts`.
- **Zero-Signup Demo**: `APP_MODE=hackathon_demo` enables Better Auth `anonymous()` and deterministic seeds.
- **Commercial Switch**: `APP_MODE=microsaas_prod` enables Email/OAuth + Polar.sh (`@polar-sh/better-auth`) or Paddle Billing.
