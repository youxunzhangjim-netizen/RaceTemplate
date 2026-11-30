#!/usr/bin/env python3
"""Run local starter checks. This does not verify a competition submission or launch."""

from __future__ import annotations

import os
import shutil
import subprocess
import sys
from pathlib import Path


def main() -> int:
    root = Path(__file__).resolve().parent.parent
    npm = shutil.which("npm.cmd" if os.name == "nt" else "npm")
    if not npm:
        print("FAIL: npm is unavailable. Install the Node version specified in package.json.", file=sys.stderr)
        return 1
    if not (root / "node_modules").is_dir():
        print("FAIL: Dependencies are not installed. Run npm ci first.", file=sys.stderr)
        return 1

    steps = [
        ("Skill source and optional mirror", [sys.executable, "scripts/sync-agents.py", "--check"]),
        ("License and Git inventory", [sys.executable, "scripts/check-fresh-git.py"]),
        ("Typecheck", [npm, "run", "typecheck"]),
        ("Tests", [npm, "run", "test"]),
        ("Build", [npm, "run", "build"]),
        ("Worker dry-run", [npm, "run", "bundle:check"]),
    ]
    for number, (label, command) in enumerate(steps, start=1):
        print(f"\n[{number}/{len(steps)}] {label}", flush=True)
        # npm is a .cmd launcher on Windows; arguments are fixed project scripts.
        result = subprocess.run(command, cwd=root, shell=os.name == "nt" and command[0] == npm)
        if result.returncode:
            print(f"FAIL: {label} exited with {result.returncode}.", file=sys.stderr)
            return result.returncode if result.returncode > 0 else 1

    print("\nPASS: Local starter checks completed.")
    print("Event rules, public links, sponsor calls, browser acceptance, and payments are separate checks.")
    return 0


if __name__ == "__main__":
    try:
        raise SystemExit(main())
    except OSError as exc:
        print(f"FAIL: Baseline command could not start: {exc}", file=sys.stderr)
        raise SystemExit(1)
