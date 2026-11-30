#!/usr/bin/env python3
"""Inventories hackathon sponsor adapters and reports file paths and line counts."""

from __future__ import annotations

import json
from pathlib import Path


def main() -> int:
    repo_root = Path(__file__).resolve().parents[4]
    adapter_dir = repo_root / "src" / "adapters" / "hackathon"
    items = []
    if adapter_dir.exists():
        for ts_file in sorted(adapter_dir.glob("*.ts")):
            lines = ts_file.read_text(encoding="utf-8").splitlines()
            items.append({
                "file": ts_file.relative_to(repo_root).as_posix(),
                "line_count": len(lines),
            })
    print(json.dumps({"hackathon_adapters": items}, indent=2))
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
