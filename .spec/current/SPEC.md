# RaceTemplate baseline specification

## Scope

Prepare the supplied template as a reproducible starting repository for `youxunzhangjim-netizen/RaceTemplate`. This is reusable infrastructure, not an entry in a selected competition. Product and event fields in `PROJECT_SPEC.md` are filled in each derived project.

## Required behavior

- Commit a compatible npm lockfile; pass skill validation, typecheck, meaningful tests, build, and Worker dry-run.
- Demo mode identifies the sample engine honestly, supports an actual anonymous session, and shows network/configuration failures.
- D1 uses an explicit auth schema and versioned migrations. Demo fixtures must not pretend to be database inserts.
- Core logic stays deterministic and isolated from platform SDKs.
- Sponsor adapters report configuration and upstream errors truthfully; do not fabricate external success or request identifiers.
- Commercial functionality remains unavailable until server-side account, webhook, entitlement, refund, and operational behavior is implemented and verified.
- Distinguish baseline checks from submission and production readiness.

## Evidence and scope limits

Record exact commands/results in `docs/BASELINE_VERIFICATION.md`. External credentials and hosting are separate from offline checks. No claims of event eligibility, live sponsor execution, payments, or GitHub publication without evidence. Candidate event research does not register the user or select a product.
