#!/usr/bin/env python3
"""Check an explicit, event-specific local manifest; never infer universal event rules."""

from __future__ import annotations

import argparse
import ipaddress
import json
import math
import re
import sys
from datetime import date, datetime, timezone
from pathlib import Path
from urllib.parse import urlparse


PLACEHOLDER = re.compile(
    r"\b(?:todo|tbd|replace[_ -]?(?:me|with)[\w-]*|your[_ -](?:worker|domain|project|video))\b"
    r"|<(?:project name|sponsor name|video-id|url|your-worker)>",
    re.IGNORECASE,
)
FLAGS = (
    "repository_required", "public_repository", "working_demo_required", "video_required",
    "license_required", "ai_disclosure_required", "prior_work_disclosure_required",
)


def example_manifest() -> dict:
    """An intentionally incomplete example, never a claim of eligibility."""
    return {
        "schema_version": 1,
        "event": {
            "name": "", "rules_url": "", "rules_reviewed_on": "",
            "submission_deadline": "", "eligibility_confirmed": False,
            "rules_review_file": "",
        },
        "project": {"name": "", "summary": ""},
        "requirements": {
            **{flag: None for flag in FLAGS},
            "video_max_seconds": None,
            "video_limit_inclusive": None,
            "required_files": [],
            "integration_proof_files": [],
        },
        "evidence": {
            "repository_url": "", "repository_public_confirmed": False,
            "demo_url": "", "demo_verified_on": "", "video_url": "",
            "video_duration_seconds": None, "license_file": "",
            "ai_disclosure_file": "", "prior_work_disclosure_file": "",
        },
    }


def validate_manifest(data: object, root: Path, now: datetime) -> list[str]:
    errors: list[str] = []
    if not isinstance(data, dict):
        return ["Manifest must be a JSON object."]
    if type(data.get("schema_version")) is not int or data.get("schema_version") != 1:
        errors.append("schema_version must be 1.")

    sections = {}
    for key in ("event", "project", "requirements", "evidence"):
        value = data.get(key)
        if not isinstance(value, dict):
            errors.append(f"{key} must be an object.")
            value = {}
        sections[key] = value
    event, project, req, evidence = (sections[key] for key in sections)

    def text(value: object, label: str) -> bool:
        if not isinstance(value, str) or not value.strip() or PLACEHOLDER.search(value):
            errors.append(f"{label} is missing or contains a placeholder.")
            return False
        return True

    def url(value: object, label: str) -> None:
        if not text(value, label):
            return
        try:
            parsed = urlparse(value)
            host = (parsed.hostname or "").lower()
            invalid = (
                parsed.scheme != "https" or not host or parsed.username is not None
                or parsed.password is not None or host == "localhost"
                or host in {"example.com", "example.org", "example.net"}
                or host.endswith((".localhost", ".local", ".example", ".invalid", ".test"))
                or host.endswith((".example.com", ".example.org", ".example.net"))
            )
            try:
                invalid = invalid or not ipaddress.ip_address(host).is_global
            except ValueError:
                pass
            if invalid:
                errors.append(f"{label} must be a real public HTTPS URL without embedded credentials.")
        except ValueError:
            errors.append(f"{label} is not a valid URL.")

    def checked_date(value: object, label: str) -> None:
        if not text(value, label):
            return
        try:
            if date.fromisoformat(value) > now.date():
                errors.append(f"{label} cannot be in the future.")
        except ValueError:
            errors.append(f"{label} must be YYYY-MM-DD.")

    def file(value: object, label: str) -> None:
        if not text(value, label):
            return
        candidate = Path(value)
        target = (root / candidate).resolve()
        if candidate.is_absolute() or not target.is_relative_to(root.resolve()):
            errors.append(f"{label} must be a repository-relative file.")
            return
        if any(part.startswith((".env", ".dev.vars")) for part in candidate.parts):
            errors.append(f"{label} cannot be a local secret/environment file.")
            return
        if not target.is_file() or target.stat().st_size == 0:
            errors.append(f"{label} must reference an existing nonempty file.")
            return
        if target.suffix.lower() in {".md", ".txt", ".json", ".yaml", ".yml"}:
            contents = target.read_text(encoding="utf-8-sig")
            if not contents.strip() or PLACEHOLDER.search(contents):
                errors.append(f"{label} references empty or placeholder evidence.")

    text(event.get("name"), "event.name")
    url(event.get("rules_url"), "event.rules_url")
    checked_date(event.get("rules_reviewed_on"), "event.rules_reviewed_on")
    file(event.get("rules_review_file"), "event.rules_review_file")
    if event.get("eligibility_confirmed") is not True:
        errors.append("event.eligibility_confirmed must reflect an actual completed eligibility review.")
    deadline = event.get("submission_deadline")
    if text(deadline, "event.submission_deadline"):
        try:
            parsed_deadline = datetime.fromisoformat(deadline.replace("Z", "+00:00"))
            if parsed_deadline.utcoffset() is None:
                errors.append("event.submission_deadline requires an explicit UTC offset or Z.")
            elif parsed_deadline <= now:
                errors.append("The event submission deadline has passed.")
        except ValueError:
            errors.append("event.submission_deadline must be an ISO 8601 timestamp.")

    text(project.get("name"), "project.name")
    text(project.get("summary"), "project.summary")
    for flag in FLAGS:
        if type(req.get(flag)) is not bool:
            errors.append(f"requirements.{flag} must explicitly be true or false after rules review.")
    if req.get("public_repository") is True and req.get("repository_required") is not True:
        errors.append("public_repository=true requires repository_required=true.")
    if req.get("repository_required") is True:
        url(evidence.get("repository_url"), "evidence.repository_url")
    if req.get("public_repository") is True and evidence.get("repository_public_confirmed") is not True:
        errors.append("The required public repository has not been confirmed.")
    if req.get("working_demo_required") is True:
        url(evidence.get("demo_url"), "evidence.demo_url")
        checked_date(evidence.get("demo_verified_on"), "evidence.demo_verified_on")

    if "video_max_seconds" not in req:
        errors.append("requirements.video_max_seconds must be explicit; use null only when rules give no cap.")
    cap = req.get("video_max_seconds")
    if cap is not None and (type(cap) not in (int, float) or not math.isfinite(cap) or cap <= 0):
        errors.append("requirements.video_max_seconds must be a positive number or null.")
        cap = None
    if cap is not None and type(req.get("video_limit_inclusive")) is not bool:
        errors.append("requirements.video_limit_inclusive must state whether the official cap permits equality.")
    if req.get("video_required") is True:
        url(evidence.get("video_url"), "evidence.video_url")
        duration = evidence.get("video_duration_seconds")
        if type(duration) not in (int, float) or not math.isfinite(duration) or duration <= 0:
            errors.append("evidence.video_duration_seconds must be the measured positive duration.")
        elif cap is not None:
            if duration > cap or (duration == cap and req.get("video_limit_inclusive") is not True):
                errors.append("Video exceeds the event's stated time limit.")

    for flag, field in (
        ("license_required", "license_file"),
        ("ai_disclosure_required", "ai_disclosure_file"),
        ("prior_work_disclosure_required", "prior_work_disclosure_file"),
    ):
        if req.get(flag) is True:
            file(evidence.get(field), f"evidence.{field}")
    for field in ("required_files", "integration_proof_files"):
        paths = req.get(field)
        if not isinstance(paths, list):
            errors.append(f"requirements.{field} must explicitly be a list (empty only if none are required).")
        else:
            for index, path in enumerate(paths):
                file(path, f"requirements.{field}[{index}]")
    return errors


def main() -> int:
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--manifest", default="submission.json", help="Local manifest path, relative to repository root.")
    parser.add_argument("--example", action="store_true", help="Print an unverified JSON starting point; do not run checks.")
    args = parser.parse_args()
    if args.example:
        print(json.dumps(example_manifest(), indent=2, ensure_ascii=False))
        return 0

    root = Path(__file__).resolve().parent.parent
    path = root / args.manifest
    if not path.is_file():
        print("NOT READY: submission manifest is missing. Select an event and review its actual rules.", file=sys.stderr)
        print("Use --example to inspect the required manifest fields; no event is preselected.", file=sys.stderr)
        return 2
    data = json.loads(path.read_text(encoding="utf-8-sig"))
    errors = validate_manifest(data, root, datetime.now(timezone.utc))
    if errors:
        print("NOT READY: local submission checks failed:", file=sys.stderr)
        for error in errors:
            print(f"  - {error}", file=sys.stderr)
        return 1
    print("PASS: Event-specific local metadata and evidence-file checks completed.")
    print("URLs were not fetched. Eligibility, evidence accuracy, live behavior, and organizer receipt need independent verification.")
    return 0


if __name__ == "__main__":
    try:
        raise SystemExit(main())
    except (OSError, ValueError) as exc:
        print(f"NOT READY: Cannot read submission evidence: {exc}", file=sys.stderr)
        raise SystemExit(1)
