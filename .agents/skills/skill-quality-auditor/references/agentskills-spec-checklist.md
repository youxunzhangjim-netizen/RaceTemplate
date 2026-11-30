# agentskills.io Compliance Checklist

- Top-level YAML keys strictly limited to: `name`, `description`, `license`, `compatibility`, `metadata`, `allowed-tools`.
- `name`: 1-64 lowercase alphanumeric + hyphens, matches directory name, excludes `claude` / `anthropic`.
- `description`: <= 1,024 chars, third-person active verb, explicit `Use when...` and `Do NOT use for...`, never unquoted `[TODO...]`.
- `SKILL.md` body: <= 500 lines; references linked at 1-level depth with forward slashes `/`.
