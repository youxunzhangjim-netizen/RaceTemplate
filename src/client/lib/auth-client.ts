import { createAuthClient } from "better-auth/client";
import { anonymousClient } from "better-auth/client/plugins";

const authClient = createAuthClient({ plugins: [anonymousClient()] });
let sessionBootstrap: Promise<void> | null = null;

async function getOrCreateGuestSession(): Promise<void> {
  const existing = await authClient.getSession();
  if (existing.error)
    throw new Error(
      existing.error.message ?? "Could not check the guest session.",
    );
  if (existing.data) return;

  const signedIn = await authClient.signIn.anonymous();
  if (signedIn.error) {
    // Another tab may have established the cookie after our first check.
    const concurrentSession = await authClient.getSession();
    if (concurrentSession.data) return;
    throw new Error(
      signedIn.error.message ?? "Could not create a guest session.",
    );
  }
  const confirmed = await authClient.getSession();
  if (confirmed.error || !confirmed.data) {
    throw new Error(
      "The guest session could not be confirmed. Check that cookies are enabled and the app URL matches the auth URL.",
    );
  }
}

/** Coalesce concurrent bootstraps, including React StrictMode's effect replay. */
export function ensureGuestSession(): Promise<void> {
  if (!sessionBootstrap) {
    sessionBootstrap = getOrCreateGuestSession().finally(() => {
      sessionBootstrap = null;
    });
  }
  return sessionBootstrap;
}
