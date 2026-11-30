#!/usr/bin/env python3
"""Cross-Host Deterministic PreToolUse / beforeShellExecution Guard.

Auto-detects host payload format (Google Antigravity, Claude Code, OpenAI Codex, Cursor)
and blocks dangerous shell commands, secret file mutations, and frozen migration edits.
"""

from __future__ import annotations

import json
import re
import sys
from typing import Any

DANGEROUS_CMD_PATTERNS = [
    (re.compile(r"\brm\s+-[a-zA-Z]*r[a-zA-Z]*f\b"), "Blocked recursive force delete (rm -rf)."),
    (re.compile(r"\bgit\s+push\b.*(--force|-f\b)"), "Blocked force push to remote repository."),
    (re.compile(r"\bgit\s+reset\s+--hard\b"), "Blocked destructive git reset --hard."),
    (re.compile(r"\bDROP\s+TABLE\b", re.IGNORECASE), "Blocked raw DROP TABLE command."),
]

PROTECTED_FILE_PATTERNS = [
    (re.compile(r"(^|/|\\)\.env($|\.(?!example))"), "Blocked direct edit of secret .env file."),
    (re.compile(r"(^|/|\\)\.dev\.vars"), "Blocked direct edit of secret .dev.vars file."),
    (re.compile(r"(^|/|\\)drizzle/\d+.*\.sql$"), "Blocked mutation of frozen SQL migration file."),
]


def detect_host(payload: dict[str, Any]) -> str:
    if "cursor_version" in payload or "hook_event_name" in payload and payload.get("hook_event_name") == "beforeShellExecution":
        return "cursor"
    if "conversationId" in payload or "toolCall" in payload:
        return "antigravity"
    return "claude_or_codex"


def extract_command_and_path(payload: dict[str, Any]) -> tuple[str, str]:
    cmd = ""
    path = ""

    # Cursor format
    if isinstance(payload.get("command"), str):
        cmd = payload["command"]
    if isinstance(payload.get("file_path"), str):
        path = payload["file_path"]

    # Claude Code / Codex format
    tool_input = payload.get("tool_input")
    if isinstance(tool_input, dict):
        cmd = cmd or str(tool_input.get("command", ""))
        path = path or str(tool_input.get("file_path") or tool_input.get("path") or "")

    # Antigravity format
    tool_call = payload.get("toolCall")
    if isinstance(tool_call, dict):
        args = tool_call.get("arguments") or tool_call.get("input") or {}
        if isinstance(args, dict):
            cmd = cmd or str(args.get("command") or args.get("CommandLine") or "")
            path = path or str(args.get("path") or args.get("TargetFile") or args.get("file_path") or "")

    return cmd, path


def emit_deny(host: str, reason: str) -> int:
    if host == "antigravity":
        print(json.dumps({"decision": "deny", "reason": reason}, ensure_ascii=False))
        return 0
    if host == "cursor":
        print(json.dumps({"permission": "deny", "userMessage": reason, "agentMessage": reason}, ensure_ascii=False))
        return 2
    print(reason, file=sys.stderr)
    return 2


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

    host = detect_host(payload)
    cmd, path = extract_command_and_path(payload)

    for pattern, reason in DANGEROUS_CMD_PATTERNS:
        if cmd and pattern.search(cmd):
            return emit_deny(host, reason)

    for pattern, reason in PROTECTED_FILE_PATTERNS:
        if path and pattern.search(path):
            return emit_deny(host, reason)

    return 0


if __name__ == "__main__":
    raise SystemExit(main())
