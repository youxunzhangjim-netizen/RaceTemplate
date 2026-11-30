#!/usr/bin/env python3
"""Pre-flight hackathon submission checklist validator."""

from __future__ import annotations

import sys
from pathlib import Path


def main() -> int:
    repo_root = Path(__file__).resolve().parents[4]
    checks = [
        ("LICENSE", repo_root / "LICENSE"),
        ("README.md", repo_root / "README.md"),
        ("PROJECT_SPEC.md", repo_root / "PROJECT_SPEC.md"),
        (".spec/current/ARCHITECTURE.md", repo_root / ".spec" / "current" / "ARCHITECTURE.md"),
    ]
    missing = [label for label, p in checks if not p.exists()]
    if missing:
        print("FAIL: Missing required submission files:", ", ".join(missing), file=sys.stderr)
        return 1

    optional_warn = [
        ("docs/INTEGRATION_PROOF.md", repo_root / "docs" / "INTEGRATION_PROOF.md"),
        ("docs/DEMO_SCRIPT_175S.md", repo_root / "docs" / "DEMO_SCRIPT_175S.md"),
    ]
    for label, p in optional_warn:
        if not p.exists():
            print(f"WARN: {label} not yet generated.")

    print("PASS: Core pre-flight submission files verified.")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
