import { beforeEach, describe, expect, it, vi } from "vitest";

const client = vi.hoisted(() => ({ getSession: vi.fn(), anonymous: vi.fn() }));
vi.mock("better-auth/client", () => ({
  createAuthClient: () => ({
    getSession: client.getSession,
    signIn: { anonymous: client.anonymous },
  }),
}));
vi.mock("better-auth/client/plugins", () => ({
  anonymousClient: () => ({ id: "anonymous" }),
}));

beforeEach(() => {
  vi.resetModules();
  vi.clearAllMocks();
});

describe("guest-session bootstrap", () => {
  it("coalesces concurrent startup calls into one anonymous sign-in", async () => {
    let finishSessionCheck!: (value: unknown) => void;
    client.getSession
      .mockImplementationOnce(
        () =>
          new Promise((resolve) => {
            finishSessionCheck = resolve;
          }),
      )
      .mockResolvedValue({ data: { user: { id: "guest-1" } }, error: null });
    client.anonymous.mockResolvedValue({
      data: { user: { id: "guest-1" } },
      error: null,
    });
    const { ensureGuestSession } =
      await import("../../src/client/lib/auth-client");
    const first = ensureGuestSession();
    const second = ensureGuestSession();
    expect(second).toBe(first);
    finishSessionCheck({ data: null, error: null });
    await Promise.all([first, second]);
    expect(client.anonymous).toHaveBeenCalledTimes(1);
    expect(client.getSession).toHaveBeenCalledTimes(2);
  });

  it("reuses an existing session without creating another user", async () => {
    client.getSession.mockResolvedValue({
      data: { user: { id: "guest-1" } },
      error: null,
    });
    const { ensureGuestSession } =
      await import("../../src/client/lib/auth-client");
    await ensureGuestSession();
    expect(client.anonymous).not.toHaveBeenCalled();
  });

  it("surfaces startup errors and allows a later retry", async () => {
    client.getSession
      .mockResolvedValueOnce({
        data: null,
        error: { message: "Database unavailable" },
      })
      .mockResolvedValue({ data: { user: { id: "guest-1" } }, error: null });
    const { ensureGuestSession } =
      await import("../../src/client/lib/auth-client");
    await expect(ensureGuestSession()).rejects.toThrow("Database unavailable");
    await expect(ensureGuestSession()).resolves.toBeUndefined();
  });
});
