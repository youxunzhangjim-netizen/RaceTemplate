export interface SponsorInvocationResult {
  provider: string;
  statusCode: number;
  // Null means the upstream response did not supply a verifiable identifier.
  txOrRequestId: string | null;
  explorerUrl?: string;
  latencyMs: number;
  rawSummary: string;
}

export interface SponsorAdapter {
  readonly name: string;
  healthCheck(): Promise<{ ok: boolean; detail: string }>;
  execute(payload: Record<string, unknown>): Promise<SponsorInvocationResult>;
}

export interface StorageAdapter {
  putObject(
    key: string,
    body: string | ArrayBuffer,
    contentType: string,
  ): Promise<void>;
  getObject(key: string): Promise<string | null>;
}

export interface BillingCheckoutRequest {
  userId: string;
  email: string;
  planSlug: string;
  successUrl: string;
}

export interface BillingAdapter {
  readonly provider: "polar" | "paddle";
  createCheckoutUrl(
    req: BillingCheckoutRequest,
  ): Promise<{ checkoutUrl: string }>;
  verifyWebhookSignature(
    rawBody: string,
    signatureHeader: string,
  ): Promise<boolean>;
}

export interface AIAdapter {
  readonly provider: string;
  generateStructured<T>(prompt: string, maxTokens: number): Promise<T>;
}
