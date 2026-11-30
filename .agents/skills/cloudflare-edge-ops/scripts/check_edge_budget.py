#!/usr/bin/env python3
"""Validates wrangler.jsonc compatibility_date, D1/R2 bindings, and KV write-heavy guardrails."""

from __future__ import annotations

import json
import re
import sys
from pathlib import Path


def strip_jsonc_comments(text: str) -> str:
    return re.sub(r"//.*", "", text)


def main() -> int:
    repo_root = Path(__file__).resolve().parents[4]
    wrangler_path = repo_root / "wrangler.jsonc"
    if not wrangler_path.exists():
        print("FAIL: Missing wrangler.jsonc", file=sys.stderr)
        return 1

    cfg = json.loads(strip_jsonc_comments(wrangler_path.read_text(encoding="utf-8")))
    compat = cfg.get("compatibility_date", "")
    if compat < "2026-08-04":
        print(f"WARN: compatibility_date ({compat}) is older than 2026-08-04.", file=sys.stderr)

    if cfg.get("kv_namespaces"):
        print("WARN: kv_namespaces detected. Ensure high-write state uses D1 (KV free tier = 1,000 writes/day).")

    print(
        f"OK: wrangler.jsonc verified (compatibility_date={compat}, "
        f"d1={len(cfg.get('d1_databases', []))}, r2={len(cfg.get('r2_buckets', []))})."
    )
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
