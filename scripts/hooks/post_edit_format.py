#!/usr/bin/env python3
"""Cross-Host PostToolUse / afterFileEdit Auto-Formatter."""

from __future__ import annotations

import json
import shutil
import subprocess
import sys
from pathlib import Path
from typing import Any

FORMATTABLE_EXTS = {".ts", ".tsx", ".js", ".jsx", ".json", ".css", ".md"}


def extract_path(payload: dict[str, Any]) -> str:
    if isinstance(payload.get("file_path"), str):
        return payload["file_path"]
    tool_input = payload.get("tool_input")
    if isinstance(tool_input, dict):
        return str(tool_input.get("file_path") or tool_input.get("path") or "")
    tool_call = payload.get("toolCall")
    if isinstance(tool_call, dict):
        args = tool_call.get("arguments") or tool_call.get("input") or {}
        if isinstance(args, dict):
            return str(args.get("path") or args.get("TargetFile") or args.get("file_path") or "")
    return ""


def main() -> int:
    raw = sys.stdin.read().strip()
    if not raw:
        return 0
    try:
        payload = json.loads(raw)
    except json.JSONDecodeError:
        return 0
    if not isinstance(payload, dict):
        return 0

    target = extract_path(payload)
    if not target:
        return 0
    p = Path(target)
    if not p.exists() or p.suffix.lower() not in FORMATTABLE_EXTS:
        return 0

    npx = shutil.which("npx")
    if not npx:
        return 0

    # Only run if node_modules/prettier is installed locally to avoid network lag
    repo_root = Path(__file__).resolve().parent.parent.parent
    if not (repo_root / "node_modules" / "prettier").exists():
        return 0

    subprocess.run(
        [npx, "--no-install", "prettier", "--write", str(p)],
        cwd=str(repo_root),
        capture_output=True,
        text=True,
        encoding="utf-8",
        errors="replace",
        timeout=12,
    )
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
