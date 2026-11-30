# Iron Laws of TDD & Verification

1. **Red -> Green -> Refactor** for all `src/engine/` logic.
2. **Zero Hallucinated Passing**: Never say "tests pass" without running `npm run test` in the current turn and reading the output.
3. **Hexagonal Purity**: Reject any PR that imports `react`, `@cloudflare/*`, or sponsor SDKs inside `src/engine/`.
