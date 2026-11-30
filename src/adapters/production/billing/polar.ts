import type { BillingAdapter, BillingCheckoutRequest } from "../../contracts";
import { BillingUnavailableError } from "./disabled";

/** Extension point only. Never starts a checkout or accepts an unverified event. */
export class PolarBillingAdapter implements BillingAdapter {
  readonly provider = "polar" as const;

  async createCheckoutUrl(
    _req: BillingCheckoutRequest,
  ): Promise<{ checkoutUrl: string }> {
    throw new BillingUnavailableError();
  }

  async verifyWebhookSignature(
    _rawBody: string,
    _signatureHeader: string,
  ): Promise<boolean> {
    return false;
  }
}
