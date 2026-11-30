export class BillingUnavailableError extends Error {
  constructor() {
    super(
      "Billing is unavailable in this starter. Implement and verify checkout, signed webhooks, and entitlements before enabling payments.",
    );
    this.name = "BillingUnavailableError";
  }
}
