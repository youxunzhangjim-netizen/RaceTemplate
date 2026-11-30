/**
 * Read-only sample inputs bundled with the starter. These are not D1 inserts.
 * Replace them with verified domain examples in a derived competition project.
 */
export const DETERMINISTIC_DEMO_SEEDS = [
  {
    id: "sample-text-01",
    title: "Text statistics example",
    inputPayload: "hello world edge engine",
  },
  {
    id: "sample-text-02",
    title: "Whitespace normalization example",
    inputPayload: "  deterministic   sample input  ",
  },
] as const;
