import { afterEach, describe, expect, it, vi } from "vitest";
import { DefaultHackathonSponsorAdapter } from "../../src/adapters/hackathon/default-sponsor";
import { PolarBillingAdapter } from "../../src/adapters/production/billing/polar";
import { PaddleBillingAdapter } from "../../src/adapters/production/billing/paddle";
import { createBillingAdapter } from "../../src/adapters";
import { getBillingStatus } from "../../src/lib/billing";
import type { Env } from "../../src/env";

afterEach(() => vi.unstubAllGlobals());

describe("generic sponsor adapter truthfulness", () => {
  it("does not report an untested endpoint as healthy", async () => {
    const fetchMock = vi.fn();
    vi.stubGlobal("fetch", fetchMock);
    const adapter = new DefaultHackathonSponsorAdapter(
      undefined,
      "https://example.invalid/sponsor",
    );
    expect((await adapter.healthCheck()).ok).toBe(false);
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it("rejects upstream errors instead of returning an apparent success", async () => {
    vi.stubGlobal(
      "fetch",
      vi
        .fn()
        .mockResolvedValue(new Response("upstream failure", { status: 500 })),
    );
    const adapter = new DefaultHackathonSponsorAdapter(
      undefined,
      "https://example.invalid/sponsor",
    );
    await expect(adapter.execute({ example: true })).rejects.toThrow(
      "HTTP 500",
    );
  });

  it("does not manufacture a provider request identifier", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn().mockResolvedValue(new Response("accepted", { status: 200 })),
    );
    const adapter = new DefaultHackathonSponsorAdapter(
      undefined,
      "https://example.invalid/sponsor",
    );
    expect((await adapter.execute({ example: true })).txOrRequestId).toBeNull();
  });

  it("preserves an actual upstream request identifier", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn().mockResolvedValue(
        new Response("accepted", {
          status: 200,
          headers: { "x-request-id": "provider-request-123" },
        }),
      ),
    );
    const adapter = new DefaultHackathonSponsorAdapter(
      undefined,
      "https://example.invalid/sponsor",
    );
    expect((await adapter.execute({ example: true })).txOrRequestId).toBe(
      "provider-request-123",
    );
  });

  it("rejects missing configuration without making a request", async () => {
    const fetchMock = vi.fn();
    vi.stubGlobal("fetch", fetchMock);
    await expect(
      new DefaultHackathonSponsorAdapter().execute({}),
    ).rejects.toThrow("SPONSOR_ENDPOINT");
    expect(fetchMock).not.toHaveBeenCalled();
  });
});

describe("unfinished billing remains unavailable", () => {
  for (const adapter of [
    new PolarBillingAdapter(),
    new PaddleBillingAdapter(),
  ]) {
    it(`${adapter.provider} rejects arbitrary webhook signatures and cannot create checkout`, async () => {
      const fetchMock = vi.fn();
      vi.stubGlobal("fetch", fetchMock);
      expect(
        await adapter.verifyWebhookSignature(
          '{"forged":true}',
          "arbitrary-nonempty-signature",
        ),
      ).toBe(false);
      await expect(
        adapter.createCheckoutUrl({
          userId: "test-user",
          email: "test@example.invalid",
          planSlug: "example",
          successUrl: "https://example.invalid/success",
        }),
      ).rejects.toThrow("Billing is unavailable");
      expect(fetchMock).not.toHaveBeenCalled();
    });
  }

  it("does not enable billing or fall back to another provider when credentials are present", () => {
    const env = {
      APP_MODE: "microsaas_prod",
      BILLING_PROVIDER: "paddle",
      POLAR_ACCESS_TOKEN: "test-token",
      POLAR_WEBHOOK_SECRET: "test-secret",
      PADDLE_API_KEY: "test-key",
      PADDLE_WEBHOOK_SECRET: "test-secret",
    } as Env;
    expect(createBillingAdapter(env)).toBeNull();
    expect(getBillingStatus(env)).toMatchObject({
      billingEnabled: false,
      configured: false,
      provider: "paddle",
      commercialStatus: "not_implemented",
    });
  });
});
