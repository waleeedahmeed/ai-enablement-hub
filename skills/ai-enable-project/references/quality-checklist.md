# Quality checklist

Use this for Phase 5 validation and for `audit` mode. Score each section Pass / Partial / Fail and give a concrete fix for every non-pass.

## A. Accuracy (most important)

- [ ] Every command appears in a manifest script, Makefile/task file, or CI step. Note the source of each.
- [ ] Every file/folder path mentioned exists.
- [ ] Every `@` import (Claude) and `@file` reference (Cursor) points to an existing file.
- [ ] Framework/language versions match manifests or lockfiles.
- [ ] Nothing contradicts the actual code. Spot-check 3 conventions against real files.

## B. Usefulness

- [ ] A new agent could build, test and lint the project using only these files.
- [ ] Project purpose and domain terms are explained in 2-5 lines.
- [ ] Boundaries are explicit: what not to edit, generated code, secrets.
- [ ] No generic advice ("write clean code", "follow best practices").

## C. Single source of truth

- [ ] Shared facts live only in `AGENTS.md`. Tool files don't repeat them, apart from the short command list in `.github/copilot-instructions.md`.
- [ ] Each path rule and subagent has the same content in every selected target's format.
- [ ] If skills exist in both `.agents/skills/` and `.claude/skills/`, the copies are identical.

## D. Context efficiency

- [ ] `AGENTS.md` and `CLAUDE.md` each under 200 lines; total `AGENTS.md` size under 32 KiB (Codex limit).
- [ ] `.github/copilot-instructions.md` under 60 lines.
- [ ] Area-specific guidance is path-scoped, not always loaded.
- [ ] Each `SKILL.md` is under 500 lines and its `description` states the use case first.

## E. Format validity per target

Shared:
- [ ] Frontmatter starts on line 1 with `---` and parses as YAML. Skill folder name equals its `name`.

Claude Code:
- [ ] `CLAUDE.md` line 1 is `@AGENTS.md`.
- [ ] `.claude/rules/*.md` have a `paths:` list; `.claude/agents/*.md` have `name` and `description`.
- [ ] `.claude/settings.json` parses as JSON.

Codex:
- [ ] Skills are in `.agents/skills/`.
- [ ] `.codex/agents/*.toml` parse as TOML and have `name`, `description`, `developer_instructions`.
- [ ] `.codex/rules/*.rules` use only `prefix_rule(pattern = [...], decision = "allow"|"prompt"|"forbidden")`.

GitHub Copilot:
- [ ] `.github/instructions/*.instructions.md` have `applyTo`.
- [ ] `.github/agents/*.agent.md` have `description`; tool names are valid aliases.
- [ ] Hook JSON has `"version": 1` and camelCase events.

Cursor:
- [ ] Rules use the `.mdc` extension with `description`/`globs`/`alwaysApply` frontmatter.
- [ ] `.cursor/mcp.json` and `.cursor/hooks.json` parse as JSON.

## F. Safety

- [ ] No secret values (keys, tokens, passwords, connection strings) anywhere.
- [ ] Claude: secret files are listed in `permissions.deny`.
- [ ] No destructive command is pre-approved in any tool's config or rules.
- [ ] Hooks exist only if approved, and run on the team's OS.
- [ ] `.gitignore` covers personal files (`CLAUDE.local.md`, `.claude/settings.local.json`) when Claude is a target.

## Audit report format

```
| Target | Section | Score | Top issue | Fix |
|---|---|---|---|---|
| Shared | A. Accuracy | Partial | `npm run e2e` not in package.json | Replace with `npm run test:e2e` |
```

End with an overall verdict per target (Ready / Needs fixes / Rebuild) and offer to re-run with `mode=update`.
