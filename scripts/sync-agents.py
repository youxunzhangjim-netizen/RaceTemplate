#!/usr/bin/env python3
"""Lint local skill conventions and maintain the generated Claude skill mirror.

This lightweight parser is not an official YAML/schema validator or a test of a
host's skill discovery, hook support, or behavior. No source skill is modified.
"""

from __future__ import annotations

import argparse
import hashlib
import re
import shutil
import sys
from pathlib import Path

ALLOWED_TOP_LEVEL_KEYS = {
    "name",
    "description",
    "license",
    "compatibility",
    "metadata",
    "allowed-tools",
}
NAME_PATTERN = re.compile(r"^[a-z0-9]+(?:-[a-z0-9]+)*$")


def parse_frontmatter(text: str) -> tuple[dict[str, str], str]:
    lines = text.splitlines()
    if not lines or lines[0].strip() != "---":
        raise ValueError("Missing opening YAML frontmatter delimiter '---'")
    end_idx = None
    for idx in range(1, len(lines)):
        if lines[idx].strip() == "---":
            end_idx = idx
            break
    if end_idx is None:
        raise ValueError("Missing closing YAML frontmatter delimiter '---'")

    fm: dict[str, str] = {}
    current_key: str | None = None
    for raw in lines[1:end_idx]:
        if not raw.strip() or raw.strip().startswith("#"):
            continue
        if raw.startswith(" ") or raw.startswith("\t"):
            if current_key:
                fm[current_key] = (fm[current_key] + " " + raw.strip()).strip()
            continue
        if ":" not in raw:
            continue
        key, val = raw.split(":", 1)
        key = key.strip()
        val = val.strip()
        fm[key] = val
        current_key = key

    body = "\n".join(lines[end_idx + 1 :])
    return fm, body


def validate_skills(skills_dir: Path) -> list[str]:
    errors: list[str] = []
    if not skills_dir.exists():
        return [f"Missing skills directory: {skills_dir}"]

    skill_dirs = sorted(p for p in skills_dir.iterdir() if p.is_dir() and not p.name.startswith("."))
    if not skill_dirs:
        return ["No skills found under .agents/skills/"]

    seen_descriptions: dict[str, set[str]] = {}
    for sdir in skill_dirs:
        skill_md = sdir / "SKILL.md"
        if not skill_md.exists():
            errors.append(f"[{sdir.name}] Missing SKILL.md")
            continue

        text = skill_md.read_text(encoding="utf-8")
        try:
            fm, body = parse_frontmatter(text)
        except ValueError as exc:
            errors.append(f"[{sdir.name}] {exc}")
            continue

        unknown_keys = set(fm.keys()) - ALLOWED_TOP_LEVEL_KEYS
        if unknown_keys:
            errors.append(
                f"[{sdir.name}] Disallowed top-level frontmatter keys {sorted(unknown_keys)}; move custom fields under metadata:"
            )

        name = fm.get("name", "").strip("'\"")
        if name != sdir.name:
            errors.append(f"[{sdir.name}] Frontmatter name '{name}' must match directory name '{sdir.name}'")
        if not NAME_PATTERN.fullmatch(name) or len(name) > 64:
            errors.append(f"[{sdir.name}] Invalid name '{name}' (must be 1-64 lowercase alphanumeric + hyphens)")

        desc = fm.get("description", "").strip()
        if not desc:
            errors.append(f"[{sdir.name}] Missing description")
        elif desc.startswith("[TODO"):
            errors.append(f"[{sdir.name}] Unquoted [TODO...] list syntax in description")
        elif len(desc.strip("'\"")) > 1024:
            errors.append(f"[{sdir.name}] Description exceeds 1024 characters")

        body_lines = body.splitlines()
        if len(body_lines) > 500:
            errors.append(f"[{sdir.name}] SKILL.md body has {len(body_lines)} lines (max 500)")

        tokens = set(re.findall(r"[a-z0-9-]{4,}", desc.lower()))
        seen_descriptions[sdir.name] = tokens

    # A local heuristic, not a measured skill-trigger evaluation.
    names = sorted(seen_descriptions.keys())
    for i in range(len(names)):
        for j in range(i + 1, len(names)):
            a, b = names[i], names[j]
            inter = seen_descriptions[a] & seen_descriptions[b]
            union = seen_descriptions[a] | seen_descriptions[b]
            if union and (len(inter) / len(union)) > 0.70:
                errors.append(f"[collision] High description overlap between '{a}' and '{b}'")

    return errors


def dir_digest(path: Path) -> str:
    h = hashlib.sha256()
    for p in sorted(path.rglob("*")):
        if p.is_file() and "__pycache__" not in p.parts and p.suffix != ".pyc":
            rel = p.relative_to(path).as_posix()
            h.update(rel.encode("utf-8") + b"\0")
            h.update(hashlib.sha256(p.read_bytes()).digest())
    return h.hexdigest()


def sync_claude_skills(repo_root: Path) -> str:
    src = repo_root / ".agents" / "skills"
    dst = repo_root / ".claude" / "skills"
    dst.parent.mkdir(parents=True, exist_ok=True)

    if dst.exists() and dst.resolve() == src.resolve():
        return "existing source link (no copy needed)"
    if dst.is_symlink():
        dst.unlink()
    elif dst.exists():
        if dst.is_dir():
            shutil.rmtree(dst)
        else:
            raise ValueError(f"Generated mirror path is not a directory: {dst}")

    # A generated copy works without Windows junction/symlink privileges.
    shutil.copytree(src, dst, ignore=shutil.ignore_patterns("__pycache__", "*.pyc"))
    return f"deterministic-copy (sha256={dir_digest(dst)[:12]})"


def check_mirror(repo_root: Path) -> list[str]:
    src = repo_root / ".agents" / "skills"
    dst = repo_root / ".claude" / "skills"
    if not dst.exists() and not dst.is_symlink():
        return []  # A fresh checkout need not have a generated local mirror.
    if not dst.is_dir():
        return [".claude/skills is not a readable directory (possibly a broken link)."]
    if dir_digest(src) != dir_digest(dst):
        return [".claude/skills differs from .agents/skills; run npm run sync:agents."]
    return []


def main() -> int:
    parser = argparse.ArgumentParser(description="Lint skill sources and sync the generated Claude mirror.")
    parser.add_argument("--check", action="store_true", help="Read-only local lint and mirror comparison, when present.")
    args = parser.parse_args()

    repo_root = Path(__file__).resolve().parent.parent
    skills_dir = repo_root / ".agents" / "skills"
    errors = validate_skills(skills_dir)
    if args.check and not errors:
        errors.extend(check_mirror(repo_root))

    if errors:
        print("Skill validation FAILED:", file=sys.stderr)
        for err in errors:
            print(f"  - {err}", file=sys.stderr)
        return 1

    if args.check:
        count = len([p for p in skills_dir.iterdir() if p.is_dir() and not p.name.startswith(".")])
        mirror = repo_root / ".claude" / "skills"
        mirror_status = "matches source" if mirror.exists() else "not generated (optional)"
        print(f"OK: {count} skill sources pass local lint; Claude mirror {mirror_status}.")
        print("Host loading, hook compatibility, and skill behavior have not been tested by this script.")
        return 0

    mode = sync_claude_skills(repo_root)
    print(f"Synced .agents/skills -> .claude/skills via {mode}")
    return 0


if __name__ == "__main__":
    try:
        raise SystemExit(main())
    except (OSError, ValueError) as exc:
        print(f"Skill synchronization failed: {exc}", file=sys.stderr)
        raise SystemExit(1)
