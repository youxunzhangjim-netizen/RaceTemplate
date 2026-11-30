import type { BillingAdapter, BillingCheckoutRequest } from "../../contracts";
import { BillingUnavailableError } from "./disabled";

/** Extension point only. Use the provider's supported verifier when implementing billing. */
export class PaddleBillingAdapter implements BillingAdapter {
  readonly provider = "paddle" as const;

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
