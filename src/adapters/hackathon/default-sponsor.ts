import { z } from "zod";
import type { SponsorAdapter, SponsorInvocationResult } from "../contracts";

/**
 * Generic HTTP extension point, not a completed sponsor integration.
 * The sample engine does not invoke it. A derived project must connect and verify
 * its actual provider, including the provider-specific response schema.
 */
export class DefaultHackathonSponsorAdapter implements SponsorAdapter {
  readonly name = "generic-http-sponsor";

  constructor(
    private readonly apiKey?: string,
    private readonly endpoint?: string,
  ) {}

  async healthCheck(): Promise<{ ok: boolean; detail: string }> {
    return {
      ok: false,
      detail: this.endpoint
        ? "An endpoint is configured; live connectivity and authorization have not been verified."
        : "SPONSOR_ENDPOINT is not configured.",
    };
  }

  async execute(
    payload: Record<string, unknown>,
  ): Promise<SponsorInvocationResult> {
    if (!this.endpoint)
      throw new Error("SPONSOR_ENDPOINT is required for sponsor execution.");
    const endpoint = new URL(this.endpoint);
    if (
      !["https:", "http:"].includes(endpoint.protocol) ||
      endpoint.username ||
      endpoint.password
    ) {
      throw new Error(
        "SPONSOR_ENDPOINT must be an HTTP(S) URL without embedded credentials.",
      );
    }
    const body = z.record(z.string(), z.unknown()).parse(payload);
    const startedAt = Date.now();
    const res = await fetch(endpoint, {
      method: "POST",
      headers: {
        "content-type": "application/json",
        ...(this.apiKey ? { authorization: `Bearer ${this.apiKey}` } : {}),
      },
      body: JSON.stringify(body),
      signal: AbortSignal.timeout(10_000),
    });
    if (!res.ok)
      throw new Error(`Sponsor request failed with HTTP ${res.status}.`);
    const text = await res.text();
    return {
      provider: this.name,
      statusCode: res.status,
      txOrRequestId: res.headers.get("x-request-id"),
      latencyMs: Date.now() - startedAt,
      rawSummary: text.slice(0, 240),
    };
  }
}
