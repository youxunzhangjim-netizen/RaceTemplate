import { beforeEach, describe, expect, it, vi } from "vitest";
import type { Env } from "../../src/env";

const auth = vi.hoisted(() => ({
  getSession: vi.fn(),
  handler: vi.fn(),
  create: vi.fn(),
}));
vi.mock("../../src/lib/auth", () => ({
  AuthConfigurationError: class extends Error {},
  createAuth: () => {
    auth.create();
    return { api: { getSession: auth.getSession }, handler: auth.handler };
  },
}));
import app from "../../src/server";

const demoEnv = {
  APP_MODE: "hackathon_demo",
  APP_PROFILE: "hackathon_default",
  BILLING_PROVIDER: "polar",
} as Env;
const productionEnv = { ...demoEnv, APP_MODE: "microsaas_prod" } as Env;
const validRequest = {
  method: "POST",
  headers: { "content-type": "application/json" },
  body: JSON.stringify({ payload: "hello world edge engine" }),
};

beforeEach(() => {
  vi.clearAllMocks();
  auth.getSession.mockResolvedValue(null);
});

describe("engine HTTP access and validation", () => {
  it("requires a real session before running the engine", async () => {
    const response = await app.request(
      "/api/v1/engine/run",
      validRequest,
      demoEnv,
    );
    expect(response.status).toBe(401);
    expect(await response.json()).toMatchObject({ code: "SESSION_REQUIRED" });
  });

  it("runs the deterministic engine after the session boundary succeeds", async () => {
    auth.getSession.mockResolvedValue({
      user: { id: "guest-1", isAnonymous: true },
    });
    const response = await app.request(
      "/api/v1/engine/run",
      validRequest,
      demoEnv,
    );
    expect(response.status).toBe(200);
    expect(await response.json()).toMatchObject({
      ok: true,
      result: { wordCount: 4, normalizedLength: 23, complexityScore: 21.45 },
    });
    expect(response.headers.get("Cache-Control")).toBe("no-store");
  });

  it("rejects whitespace-only and malformed JSON requests", async () => {
    auth.getSession.mockResolvedValue({
      user: { id: "guest-1", isAnonymous: true },
    });
    for (const body of ['{"payload":"   "}', "not JSON"]) {
      const response = await app.request(
        "/api/v1/engine/run",
        { ...validRequest, body },
        demoEnv,
      );
      expect(response.status).toBe(400);
    }
  });

  it("rejects oversized requests before parsing or authentication", async () => {
    const response = await app.request(
      "/api/v1/engine/run",
      {
        ...validRequest,
        body: JSON.stringify({ payload: "a".repeat(70_000) }),
      },
      demoEnv,
    );
    expect(response.status).toBe(413);
    expect(auth.create).not.toHaveBeenCalled();
  });
});

describe("commercial modes fail closed", () => {
  for (const path of [
    "/api/v1/engine/run",
    "/api/auth/sign-in/anonymous",
    "/api/billing/checkout",
    "/api/webhooks/paddle",
    "/api/webhooks/polar",
  ]) {
    it(`blocks ${path} without touching authentication or payment providers`, async () => {
      const response = await app.request(path, validRequest, productionEnv);
      expect(response.status).toBe(503);
      expect(await response.json()).toMatchObject({
        code: "COMMERCIAL_NOT_IMPLEMENTED",
      });
      expect(auth.create).not.toHaveBeenCalled();
    });
  }

  it("reports billing and sponsor capability truthfully", async () => {
    const response = await app.request("/api/mode", {}, productionEnv);
    expect(await response.json()).toMatchObject({
      appMode: "microsaas_prod",
      billingEnabled: false,
      configured: false,
      sponsorIntegrated: false,
      seeds: [],
    });
  });
});
