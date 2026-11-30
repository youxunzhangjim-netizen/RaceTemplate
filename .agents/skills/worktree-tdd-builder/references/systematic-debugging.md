# Systematic Root-Cause Debugging

1. Capture exact failing command, stack trace, and minimal reproduction input.
2. Form one falsifiable hypothesis and inspect the exact file/line before editing.
3. Add a targeted Vitest regression test that fails before the fix and passes after.
4. Never apply speculative multi-file shotgun edits.
