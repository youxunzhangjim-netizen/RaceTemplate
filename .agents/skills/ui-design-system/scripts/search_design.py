#!/usr/bin/env python3
"""Zero-dependency BM25 Design Intelligence Search Engine (k1=1.5, b=0.75, MAX_RESULTS=3)."""

from __future__ import annotations

import argparse
import csv
import math
import re
from collections import Counter
from pathlib import Path

K1 = 1.5
B = 0.75
MAX_RESULTS = 3
DOMAINS = ["styles", "colors", "typography", "landing", "charts", "ux-guidelines"]


def tokenize(text: str) -> list[str]:
    return [t for t in re.findall(r"[a-z0-9]+", text.lower()) if len(t) >= 3]


def bm25_search(rows: list[dict[str, str]], query: str, search_cols: list[str]) -> list[dict[str, str]]:
    q_tokens = tokenize(query)
    if not rows:
        return []
    if not q_tokens:
        return rows[:MAX_RESULTS]

    docs = [tokenize(" ".join(row.get(c, "") for c in search_cols)) for row in rows]
    avgdl = sum(len(d) for d in docs) / max(len(docs), 1)
    n_docs = len(docs)

    df: Counter[str] = Counter()
    for d in docs:
        for t in set(d):
            df[t] += 1

    scored: list[tuple[float, int, dict[str, str]]] = []
    for idx, (row, doc) in enumerate(zip(rows, docs)):
        tf = Counter(doc)
        dl = len(doc)
        score = 0.0
        for t in q_tokens:
            if t not in tf:
                continue
            idf = math.log((n_docs - df[t] + 0.5) / (df[t] + 0.5) + 1.0)
            num = tf[t] * (K1 + 1.0)
            den = tf[t] + K1 * (1.0 - B + B * (dl / max(avgdl, 1.0)))
            score += idf * (num / den)
        scored.append((score, -idx, row))

    scored.sort(key=lambda x: (x[0], x[1]), reverse=True)
    return [row for _, _, row in scored[:MAX_RESULTS]]


def load_csv(data_dir: Path, domain: str) -> list[dict[str, str]]:
    path = data_dir / f"{domain}.csv"
    if not path.exists():
        return []
    with path.open("r", encoding="utf-8", newline="") as f:
        return list(csv.DictReader(f))


def render_design_system(query: str, data_dir: Path) -> str:
    sections = [f"# Design System Spec — Query: `{query}`\n"]
    for domain in DOMAINS:
        rows = load_csv(data_dir, domain)
        if not rows:
            continue
        search_cols = [c for c in rows[0].keys() if c in ("name", "keywords", "category", "best_for")]
        top = bm25_search(rows, query, search_cols or list(rows[0].keys()))
        sections.append(f"## {domain.replace('-', ' ').title()}")
        for r in top:
            summary = " | ".join(f"**{k}**: {v}" for k, v in r.items() if k != "keywords")
            sections.append(f"- {summary}")
        sections.append("")
    return "\n".join(sections)


def main() -> int:
    parser = argparse.ArgumentParser(description="BM25 offline design system search.")
    parser.add_argument("query", help="Product domain or aesthetic keywords")
    parser.add_argument("--design-system", action="store_true", help="Generate full design system output")
    parser.add_argument("--persist", action="store_true", help="Persist output to docs/design-system/")
    parser.add_argument("--page", default=None, help="Optional page override name (e.g. pricing)")
    args = parser.parse_args()

    script_dir = Path(__file__).resolve().parent
    data_dir = script_dir.parent / "assets" / "data"
    repo_root = script_dir.parents[3]

    output = render_design_system(args.query, data_dir)
    if args.persist:
        out_dir = repo_root / "docs" / "design-system"
        if args.page:
            target = out_dir / "pages" / f"{args.page}.md"
        else:
            target = out_dir / "MASTER.md"
        target.parent.mkdir(parents=True, exist_ok=True)
        target.write_text(output, encoding="utf-8", newline="\n")
        print(f"Persisted design system to {target.relative_to(repo_root).as_posix()}")
    else:
        print(output)
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
