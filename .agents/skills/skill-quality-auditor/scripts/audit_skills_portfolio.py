#!/usr/bin/env python3
"""Portfolio-wide Agent Skills Auditor (schema, line budget, collision map, Windows/UTF-8 checks)."""

from __future__ import annotations

import ast
import json
import subprocess
import sys
from pathlib import Path


def check_python_scripts(skills_dir: Path) -> list[str]:
    warnings: list[str] = []
    for py_file in sorted(skills_dir.rglob("*.py")):
        text = py_file.read_text(encoding="utf-8")
        rel = py_file.relative_to(skills_dir.parents[1]).as_posix()
        try:
            tree = ast.parse(text, filename=rel)
        except SyntaxError as exc:
            warnings.append(f"[{rel}] SyntaxError: {exc}")
            continue

        uses_select_call = False
        for node in ast.walk(tree):
            if isinstance(node, ast.Call) and isinstance(node.func, ast.Attribute):
                if node.func.attr == "select" and isinstance(node.func.value, ast.Name) and node.func.value.id == "select":
                    uses_select_call = True
        if uses_select_call:
            warnings.append(f"[{rel}] Calls Unix-only select.select() on pipes (breaks on native Windows).")

        if (
            ("open(" in text or "read_text(" in text or "write_text(" in text)
            and 'encoding="utf-8"' not in text
            and "encoding='utf-8'" not in text
        ):
            warnings.append(f"[{rel}] File I/O missing explicit encoding='utf-8'.")
    return warnings


def main() -> int:
    repo_root = Path(__file__).resolve().parents[4]
    skills_dir = repo_root / ".agents" / "skills"
    sync_script = repo_root / "scripts" / "sync-agents.py"

    proc = subprocess.run(
        [sys.executable, str(sync_script), "--check"],
        capture_output=True,
        text=True,
        encoding="utf-8",
        errors="replace",
    )
    script_warnings = check_python_scripts(skills_dir)

    skill_summaries = []
    for sdir in sorted(p for p in skills_dir.iterdir() if p.is_dir() and not p.name.startswith(".")):
        md = sdir / "SKILL.md"
        lines = len(md.read_text(encoding="utf-8").splitlines()) if md.exists() else 0
        skill_summaries.append({"name": sdir.name, "lines": lines})

    report = {
        "sync_check_passed": proc.returncode == 0,
        "sync_check_output": (proc.stdout or proc.stderr).strip(),
        "total_skills": len(skill_summaries),
        "skills": skill_summaries,
        "windows_utf8_warnings": script_warnings,
    }
    print(json.dumps(report, indent=2, ensure_ascii=False))
    return 0 if (proc.returncode == 0 and not script_warnings) else 1


if __name__ == "__main__":
    raise SystemExit(main())
