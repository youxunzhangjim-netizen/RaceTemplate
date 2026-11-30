import { describe, it, expect } from "vitest";
import { runCoreEngine } from "../../src/engine";

describe("src/engine pure domain invariants", () => {
  it("computes deterministic output for valid payloads", () => {
    const out = runCoreEngine({
      payload: "hello world edge engine",
      precision: 2,
    });
    expect(out).toEqual({
      wordCount: 4,
      normalizedLength: 23,
      complexityScore: 21.45,
      summary: "Processed 4 tokens deterministically (score=21.45).",
    });
  });

  it("rejects empty payload via Zod validation", () => {
    expect(() => runCoreEngine({ payload: "" })).toThrow();
  });

  it("rejects whitespace-only input instead of reporting a successful empty result", () => {
    expect(() => runCoreEngine({ payload: " \n\t " })).toThrow();
  });

  it("normalizes surrounding whitespace without changing the meaningful input", () => {
    expect(runCoreEngine({ payload: "  hello world  " })).toEqual(
      runCoreEngine({ payload: "hello world" }),
    );
  });

  it("rejects unsupported precision and oversized input", () => {
    expect(() => runCoreEngine({ payload: "hello", precision: 0 })).toThrow();
    expect(() => runCoreEngine({ payload: "hello", precision: 7 })).toThrow();
    expect(() => runCoreEngine({ payload: "a".repeat(10_001) })).toThrow();
  });
});
