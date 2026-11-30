#!/usr/bin/env python3
"""Fail closed: this reusable starter has no completed production acceptance suite."""

from __future__ import annotations

import sys


def main() -> int:
    print("NOT READY: commercial launch is not implemented or verified in RaceTemplate.", file=sys.stderr)
    print(
        "APP_MODE, legal-page files, and billing placeholders are not launch evidence.\n"
        "Before replacing this gate, implement and verify:\n"
        "  - production accounts, server-side authorization, and tenant isolation;\n"
        "  - provider checkout and signature-verified, replay-safe webhook handling;\n"
        "  - durable, idempotent entitlements for payment, cancellation, and refund events;\n"
        "  - actual provider onboarding, pricing, policies, and support details;\n"
        "  - sandbox lifecycle tests, operational limits, recovery, and monitored deployment.\n"
        "Then replace this blocked gate with executable production acceptance checks.\n"
        "No environment variable or checklist acknowledgment enables payments here.",
        file=sys.stderr,
    )
    return 2


if __name__ == "__main__":
    raise SystemExit(main())
