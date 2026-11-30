import { Hono } from "hono";
import { bodyLimit } from "hono/body-limit";
import type { Env } from "../env";
import { runCoreEngine, EngineInputSchema } from "../engine";
import { AuthConfigurationError, createAuth } from "../lib/auth";
import { COMMERCIAL_MODE_MESSAGE, getBillingStatus } from "../lib/billing";
import { DETERMINISTIC_DEMO_SEEDS } from "../db/demo-fixtures";

const app = new Hono<{ Bindings: Env }>();

app.use("/api/*", async (c, next) => {
  c.header("Cache-Control", "no-store");
  await next();
});

app.get("/api/health", (c) =>
  c.json({
    ok: true,
    mode: c.env.APP_MODE,
    profile: c.env.APP_PROFILE,
    scope: "http_endpoint_only",
  }),
);

app.get("/api/mode", (c) =>
  c.json({
    ...getBillingStatus(c.env),
    sponsorIntegrated: false,
    seeds: c.env.APP_MODE === "hackathon_demo" ? DETERMINISTIC_DEMO_SEEDS : [],
  }),
);

app.all("/api/auth/*", async (c) => {
  if (c.env.APP_MODE !== "hackathon_demo") {
    return c.json(
      { error: COMMERCIAL_MODE_MESSAGE, code: "COMMERCIAL_NOT_IMPLEMENTED" },
      503,
    );
  }
  return createAuth(c.env).handler(c.req.raw);
});

app.use(
  "/api/v1/engine/*",
  bodyLimit({
    maxSize: 64 * 1024,
    onError: (c) => c.json({ error: "Request body is too large." }, 413),
  }),
);

app.post("/api/v1/engine/run", async (c) => {
  if (c.env.APP_MODE !== "hackathon_demo") {
    return c.json(
      { error: COMMERCIAL_MODE_MESSAGE, code: "COMMERCIAL_NOT_IMPLEMENTED" },
      503,
    );
  }
  const session = await createAuth(c.env).api.getSession({
    headers: c.req.raw.headers,
  });
  if (!session)
    return c.json(
      { error: "A guest session is required.", code: "SESSION_REQUIRED" },
      401,
    );

  const body = await c.req.json().catch(() => null);
  const parsed = EngineInputSchema.safeParse(body);
  if (!parsed.success) {
    return c.json({ error: "Invalid input", issues: parsed.error.issues }, 400);
  }
  return c.json({ ok: true, result: runCoreEngine(parsed.data) });
});

app.all("/api/webhooks/*", (c) =>
  c.json(
    { error: COMMERCIAL_MODE_MESSAGE, code: "COMMERCIAL_NOT_IMPLEMENTED" },
    503,
  ),
);
app.all("/api/billing/*", (c) =>
  c.json(
    { error: COMMERCIAL_MODE_MESSAGE, code: "COMMERCIAL_NOT_IMPLEMENTED" },
    503,
  ),
);

app.onError((error, c) => {
  if (error instanceof AuthConfigurationError) {
    return c.json({ error: error.message, code: "AUTH_NOT_CONFIGURED" }, 503);
  }
  console.error("Request failed", { errorName: error.name });
  return c.json(
    {
      error:
        "The request failed. Check the local server logs and database migration.",
      code: "REQUEST_FAILED",
    },
    500,
  );
});

export default app;
