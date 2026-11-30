#!/usr/bin/env python3
"""Cross-platform Git Worktree helper for parallel wave execution."""

from __future__ import annotations

import argparse
import shutil
import subprocess
import sys
from pathlib import Path


def run_git(args: list[str], cwd: Path) -> int:
    git = shutil.which("git")
    if not git:
        print("Error: git executable not found in PATH.", file=sys.stderr)
        return 1
    proc = subprocess.run([git, *args], cwd=str(cwd), text=True, encoding="utf-8", errors="replace")
    return proc.returncode


def main() -> int:
    parser = argparse.ArgumentParser(description="Create or remove isolated Git worktrees.")
    sub = parser.add_subparsers(dest="cmd", required=True)
    c = sub.add_parser("create")
    c.add_argument("name", help="Branch and worktree suffix (e.g. wave1-engine)")
    r = sub.add_parser("remove")
    r.add_argument("name", help="Worktree suffix to remove")
    sub.add_parser("list")
    args = parser.parse_args()

    repo_root = Path(__file__).resolve().parents[4]
    wt_root = repo_root.parent / f"{repo_root.name}-worktrees"

    if args.cmd == "list":
        return run_git(["worktree", "list"], repo_root)
    if args.cmd == "create":
        wt_root.mkdir(parents=True, exist_ok=True)
        target = wt_root / args.name
        return run_git(["worktree", "add", "-b", args.name, str(target)], repo_root)
    if args.cmd == "remove":
        target = wt_root / args.name
        return run_git(["worktree", "remove", str(target)], repo_root)
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
