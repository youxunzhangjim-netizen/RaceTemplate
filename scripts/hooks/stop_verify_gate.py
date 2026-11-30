#!/usr/bin/env python3
"""Cross-Host Stop Verification Gate.

Prevents an AI agent from declaring completion while TypeScript typecheck or Vitest fails.
Skips cleanly if node_modules is not yet installed or no src/tests files changed.
"""

from __future__ import annotations

import json
import shutil
import subprocess
import sys
from pathlib import Path
from typing import Any


def detect_host(payload: dict[str, Any]) -> str:
    if "cursor_version" in payload or payload.get("hook_event_name") == "stop":
        return "cursor"
    if "conversationId" in payload or "stopReason" in payload:
        return "antigravity"
    return "claude_or_codex"


def emit_continue(host: str, reason: str) -> int:
    if host == "antigravity":
        print(json.dumps({"decision": "continue", "reason": reason}, ensure_ascii=False))
        return 0
    if host == "cursor":
        print(json.dumps({"followup_message": reason}, ensure_ascii=False))
        return 0
    print(reason, file=sys.stderr)
    return 2


def has_code_changes(repo_root: Path) -> bool:
    git = shutil.which("git")
    if not git or not (repo_root / ".git").exists():
        return False
    proc = subprocess.run(
        [git, "status", "--porcelain"],
        cwd=str(repo_root),
        capture_output=True,
        text=True,
        encoding="utf-8",
        errors="replace",
    )
    if proc.returncode != 0:
        return False
    for line in proc.stdout.splitlines():
        path = line[3:].strip()
        if path.startswith(("src/", "tests/")):
            return True
    return False


def main() -> int:
    raw = sys.stdin.read().strip()
    payload: dict[str, Any] = {}
    if raw:
        try:
            parsed = json.loads(raw)
            if isinstance(parsed, dict):
                payload = parsed
        except json.JSONDecodeError:
            pass

    repo_root = Path(__file__).resolve().parent.parent.parent
    if not (repo_root / "node_modules").exists() or not has_code_changes(repo_root):
        return 0

    npm = shutil.which("npm")
    if not npm:
        return 0

    host = detect_host(payload)
    for script in ("typecheck", "test"):
        proc = subprocess.run(
            [npm, "run", script],
            cwd=str(repo_root),
            capture_output=True,
            text=True,
            encoding="utf-8",
            errors="replace",
            timeout=50,
        )
        if proc.returncode != 0:
            tail = (proc.stderr or proc.stdout).strip()[-600:]
            return emit_continue(
                host,
                f"Verification gate failed on `npm run {script}`. Fix errors before stopping:\n{tail}",
            )

    return 0


if __name__ == "__main__":
    raise SystemExit(main())
