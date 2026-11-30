import { z } from "zod";
import { EngineOutputSchema } from "../../engine";

const ModeResponseSchema = z.object({
  appMode: z.enum(["hackathon_demo", "microsaas_prod"]),
  billingEnabled: z.boolean(),
  configured: z.boolean(),
  sponsorIntegrated: z.boolean(),
  seeds: z.array(
    z.object({ id: z.string(), title: z.string(), inputPayload: z.string() }),
  ),
});
const EngineResponseSchema = z.object({
  ok: z.literal(true),
  result: EngineOutputSchema,
});
const ErrorResponseSchema = z.object({
  error: z.string().optional(),
  message: z.string().optional(),
});

export type ModeResponse = z.infer<typeof ModeResponseSchema>;
export type EngineResponse = z.infer<typeof EngineResponseSchema>;

export class ApiError extends Error {
  constructor(
    message: string,
    readonly status: number,
  ) {
    super(message);
    this.name = "ApiError";
  }
}

async function requestJson(
  path: string,
  options?: RequestInit,
): Promise<unknown> {
  const response = await fetch(path, {
    credentials: "same-origin",
    ...options,
  });
  let data: unknown;
  try {
    data = await response.json();
  } catch {
    throw new ApiError(
      "The API did not return JSON. Check that the local application server is running.",
      response.status,
    );
  }
  if (!response.ok) {
    const parsed = ErrorResponseSchema.safeParse(data);
    const message = parsed.success
      ? (parsed.data.error ?? parsed.data.message)
      : undefined;
    throw new ApiError(
      message ?? `Request failed with HTTP ${response.status}.`,
      response.status,
    );
  }
  return data;
}

export async function loadMode(): Promise<ModeResponse> {
  return ModeResponseSchema.parse(await requestJson("/api/mode"));
}

export async function runEngine(payload: string): Promise<EngineResponse> {
  return EngineResponseSchema.parse(
    await requestJson("/api/v1/engine/run", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ payload }),
    }),
  );
}
