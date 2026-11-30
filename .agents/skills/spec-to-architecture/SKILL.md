---
name: spec-to-architecture
description: Reads PROJECT_SPEC.md to generate .spec/current/SPEC.md, ARCHITECTURE.md, adapter contracts, and dependency-ordered wave tasks. Use at project start or when PROJECT_SPEC.md changes. Do NOT use for auditing external hackathon legal rules or writing UI CSS.
license: MIT
compatibility: Antigravity, Claude Code, Codex, Cursor
metadata:
  version: 1.0.0
  tier: core
---

# Spec-to-Architecture

Transforms a filled `PROJECT_SPEC.md` into living architecture files and parallelizable wave tasks without bloated ceremony.

## Workflow
1. Read `PROJECT_SPEC.md` and `.spec/current/SPEC.md`. Verify all 6 sections are populated; if critical fields (core engine invariants or target sponsor SDKs) are empty, list concise clarifying questions before writing code.
2. Update `.spec/current/SPEC.md` using `templates/spec-template.md` as the single living specification.
3. Update `.spec/current/ARCHITECTURE.md` using `templates/plan-template.md` and `references/hexagonal-patterns.md`:
   - Isolate 100% pure domain logic in `src/engine/` (zero React, DOM, cloud, or Web3 imports).
   - Define every external sponsor SDK and commercial billing/storage provider behind `src/adapters/contracts.ts`.
4. Create `.spec/changes/mvp/tasks.md` using `templates/tasks-wave-template.md` split into non-overlapping parallel waves:
   - **Wave 1**: `src/engine/` Zod schemas + failing Vitest assertions + pure implementation.
   - **Wave 2**: `src/adapters/hackathon/` real sponsor adapters + Hono API routes + Better Auth `anonymous()` demo seed.
   - **Wave 3**: React UI components conforming to `docs/design-system/MASTER.md`.
5. Stop and request developer approval on `.spec/current/ARCHITECTURE.md` and `.spec/changes/mvp/tasks.md` before launching Wave 1.
