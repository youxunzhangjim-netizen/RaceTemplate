import { z } from "zod";

/**
 * HEXAGONAL CORE INVARIANT:
 * This module MUST remain 100% pure TypeScript + Zod.
 * ZERO imports from React, DOM, Cloudflare, Polar, Paddle, or Web3 SDKs.
 */

export const EngineInputSchema = z.object({
  payload: z.string().max(10_000).trim().min(1, "Payload must contain text"),
  precision: z.number().int().min(1).max(6).default(2),
});

export type EngineInput = z.infer<typeof EngineInputSchema>;

export const EngineOutputSchema = z.object({
  normalizedLength: z.number().int().nonnegative(),
  wordCount: z.number().int().nonnegative(),
  complexityScore: z.number().min(0).max(100),
  summary: z.string(),
});

export type EngineOutput = z.infer<typeof EngineOutputSchema>;

export function runCoreEngine(rawInput: unknown): EngineOutput {
  const parsed = EngineInputSchema.parse(rawInput);
  const trimmed = parsed.payload.trim();
  const words = trimmed.split(/\s+/).filter(Boolean);
  const rawScore = Math.min(100, words.length * 4.5 + trimmed.length * 0.15);
  const factor = 10 ** parsed.precision;
  const complexityScore = Math.round(rawScore * factor) / factor;

  return EngineOutputSchema.parse({
    normalizedLength: trimmed.length,
    wordCount: words.length,
    complexityScore,
    summary: `Processed ${words.length} tokens deterministically (score=${complexityScore}).`,
  });
}
