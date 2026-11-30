import type { Env } from "../env";
import type {
  BillingAdapter,
  SponsorAdapter,
  StorageAdapter,
} from "./contracts";
import { DefaultHackathonSponsorAdapter } from "./hackathon/default-sponsor";
import { R2StorageAdapter } from "./production/r2-storage";

export function createSponsorAdapter(env: Env): SponsorAdapter {
  if (
    env.APP_MODE !== "hackathon_demo" ||
    env.APP_PROFILE !== "hackathon_default"
  ) {
    throw new Error(
      "No sponsor adapter is implemented for the selected mode and profile.",
    );
  }
  return new DefaultHackathonSponsorAdapter(
    env.SPONSOR_API_KEY,
    env.SPONSOR_ENDPOINT,
  );
}

export function createStorageAdapter(env: Env): StorageAdapter {
  if (!env.BUCKET) throw new Error("R2 storage is not configured.");
  return new R2StorageAdapter(env.BUCKET);
}

/** Commercial adapters deliberately remain unavailable, even when credentials exist. */
export function createBillingAdapter(_env: Env): BillingAdapter | null {
  return null;
}
