#!/usr/bin/env python3
"""Report this template's license and Git history without claiming event eligibility."""

from __future__ import annotations

import shutil
import subprocess
import sys
from pathlib import Path


def main() -> int:
    repo_root = Path(__file__).resolve().parent.parent
    license_file = repo_root / "LICENSE"
    if not license_file.is_file() or not license_file.read_text(encoding="utf-8").strip():
        print("FAIL: Preserve the nonempty LICENSE supplied with this template.", file=sys.stderr)
        return 1

    print("OK: Root LICENSE is present. This is a template check, not an event license ruling.")
    git = shutil.which("git")
    if not git or not (repo_root / ".git").exists():
        print("INFO: No local Git history available; history inspection skipped.")
        return 0

    proc = subprocess.run(
        [git, "rev-list", "--count", "HEAD"],
        cwd=repo_root,
        capture_output=True,
        text=True,
        encoding="utf-8",
        errors="replace",
        timeout=15,
    )
    if proc.returncode != 0:
        head = subprocess.run(
            [git, "rev-parse", "--verify", "HEAD"],
            cwd=repo_root,
            capture_output=True,
            text=True,
            encoding="utf-8",
            errors="replace",
            timeout=15,
        )
        if head.returncode != 0:
            print("INFO: HEAD is not available; commit history has not been verified.")
            return 0
        print(f"FAIL: Cannot inspect Git history: {proc.stderr.strip()}", file=sys.stderr)
        return 1

    print(f"INFO: HEAD has {proc.stdout.strip()} reachable commit(s).")
    print("Commit count does not prove atomic changes, creation dates, or fresh-code compliance.")
    print("Disclose prior work and compare actual changes with the selected event's rules.")
    return 0


if __name__ == "__main__":
    try:
        raise SystemExit(main())
    except (OSError, subprocess.TimeoutExpired) as exc:
        print(f"FAIL: License/Git inspection could not finish: {exc}", file=sys.stderr)
        raise SystemExit(1)
