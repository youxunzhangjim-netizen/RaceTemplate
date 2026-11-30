import type { Env } from "../env";

export const COMMERCIAL_MODE_MESSAGE =
  "Commercial mode is unavailable until account, payment, and entitlement handling are implemented and verified.";

export function getBillingStatus(env: Env) {
  return {
    appMode: env.APP_MODE,
    billingEnabled: false,
    provider: env.BILLING_PROVIDER,
    configured: false,
    commercialStatus: "not_implemented" as const,
  };
}
