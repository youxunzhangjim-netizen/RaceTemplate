# Polar.sh + Better Auth Integration Guide (Default MoR)

- **Plugin**: `@polar-sh/better-auth` handles automatic customer creation on signup, hosted Checkout, Customer Portal, usage metering, license keys, and signature-verified webhooks.
- **2026 Pricing**: Starter $0/mo (5% + $0.50), Pro $20/mo (3.8% + $0.40, breakeven ~$1,379-$1,500/mo), +1.5% non-US card surcharge, pass-through Stripe payout fees.
- **Webhook Lifecycle Test**: In Polar Sandbox, verify `onOrderPaid` -> `onSubscriptionActive` -> `onSubscriptionRevoked` / `onOrderRefunded` updates D1 `subscriptions` accurately.
