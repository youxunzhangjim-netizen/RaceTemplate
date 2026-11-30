#!/usr/bin/env python3
"""Delegates to root scripts/verify-saas-launch.py for single-source verification."""

from __future__ import annotations

import subprocess
import sys
from pathlib import Path


def main() -> int:
    repo_root = Path(__file__).resolve().parents[4]
    target = repo_root / "scripts" / "verify-saas-launch.py"
    return subprocess.run([sys.executable, str(target)], encoding="utf-8", errors="replace").returncode


if __name__ == "__main__":
    raise SystemExit(main())
