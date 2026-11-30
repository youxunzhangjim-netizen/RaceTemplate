import { betterAuth } from "better-auth";
import { drizzleAdapter } from "better-auth/adapters/drizzle";
import { anonymous } from "better-auth/plugins";
import { drizzle } from "drizzle-orm/d1";
import * as schema from "../db/schema";
import type { Env } from "../env";

export class AuthConfigurationError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "AuthConfigurationError";
  }
}

export function createAuth(env: Env) {
  if (env.APP_MODE !== "hackathon_demo") {
    throw new AuthConfigurationError(
      "Commercial authentication is not enabled in this starter.",
    );
  }
  if (!env.DB) {
    throw new AuthConfigurationError(
      "The local D1 database is not configured.",
    );
  }
  if (
    !env.BETTER_AUTH_SECRET ||
    env.BETTER_AUTH_SECRET.length < 32 ||
    /replace[-_ ]|example|placeholder/i.test(env.BETTER_AUTH_SECRET)
  ) {
    throw new AuthConfigurationError(
      "Set a new BETTER_AUTH_SECRET of at least 32 characters in .dev.vars.",
    );
  }

  const db = drizzle(env.DB, { schema });
  return betterAuth({
    secret: env.BETTER_AUTH_SECRET,
    baseURL: env.BETTER_AUTH_URL,
    database: drizzleAdapter(db, { provider: "sqlite", schema }),
    emailAndPassword: { enabled: false },
    plugins: [anonymous()],
  });
}
