export interface Env {
  ASSETS: Fetcher;
  DB: D1Database;
  BUCKET?: R2Bucket;

  // Dual-Mode Switches
  APP_MODE: "hackathon_demo" | "microsaas_prod";
  APP_PROFILE: string;
  BILLING_PROVIDER: "polar" | "paddle";

  // Auth
  BETTER_AUTH_SECRET: string;
  BETTER_AUTH_URL?: string;

  // Hackathon Sponsor SDK
  SPONSOR_API_KEY?: string;
  SPONSOR_ENDPOINT?: string;

  // Polar.sh (Default MoR)
  POLAR_ENV?: "sandbox" | "production";
  POLAR_ACCESS_TOKEN?: string;
  POLAR_PRO_PRODUCT_ID?: string;
  POLAR_WEBHOOK_SECRET?: string;

  // Paddle Billing (Optional B2B MoR)
  PADDLE_ENV?: "sandbox" | "production";
  PADDLE_API_KEY?: string;
  PADDLE_WEBHOOK_SECRET?: string;
}
