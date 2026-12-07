# Target guide: Claude Code

Source: https://code.claude.com/docs (memory, skills, sub-agents, settings, hooks).

## Files to generate

| File | Required | Purpose |
|---|---|---|
| `CLAUDE.md` | yes | Line 1 is `@AGENTS.md`, then only Claude-specific notes. Under 200 lines |
| `.claude/rules/<topic>.md` | per approved path rule | Loads only when matching files are touched |
| `.claude/skills/<name>/SKILL.md` | per approved skill | See the skills-folder rule in `universal-standards.md` |
| `.claude/agents/<name>.md` | per approved subagent | Specialist with its own context and tools |
| `.claude/settings.json` | yes | Deny reading secret files; allow verified test/lint/build commands; hooks only if approved |
| `.mcp.json` | only if approved | Project MCP servers, credentials via env vars |
| `.gitignore` | append | `CLAUDE.local.md`, `.claude/settings.local.json` |

## CLAUDE.md

```markdown
@AGENTS.md

# Claude Code notes

## Skills and subagents in this repo
- `/<skill-name>`: <when to use it>
- `<agent-name>` subagent: <when to delegate to it>

## Claude-specific guidance
- Path rules in `.claude/rules/` load automatically for matching files.
- <MCP servers available, hooks that run automatically, if any>
```

Claude Code reads `AGENTS.md` directly only when no `CLAUDE.md` exists, so keep the `@AGENTS.md` import as line 1.

## Path rule: `.claude/rules/<topic>.md`

```markdown
---
paths:
  - "src/api/**/*.ts"
---

# API rules
- <rule>
```

Use quoted globs relative to the project root. Brace expansion like `**/*.{ts,tsx}` is allowed. A rule without `paths` loads every session; avoid that.

## Skill frontmatter (Claude extensions allowed in `.claude/skills` only)

Portable fields (`name`, `description`) work everywhere. If the skill lives only in `.claude/skills/`, Claude-only fields are allowed: `disable-model-invocation: true` for workflows with side effects, `argument-hint`, `allowed-tools`, `paths`, `context: fork`. Arguments: `$ARGUMENTS`, `$0`. Bundled files: `${CLAUDE_SKILL_DIR}/...`.

## Subagent: `.claude/agents/<name>.md`

```markdown
---
name: code-reviewer
description: Reviews changed code against this project's conventions. Use proactively after significant edits.
tools: Read, Glob, Grep, Bash
model: inherit
---

You are the code reviewer for <project>. Read `AGENTS.md` first. Checklist: ...
```

Required: `name`, `description`. Multi-word fields use camelCase (`disallowedTools`, `maxTurns`). Give reviewers read-only tools.

## `.claude/settings.json`

```json
{
  "permissions": {
    "allow": ["Bash(npm run test *)", "Bash(npm run lint *)"],
    "deny": ["Read(./.env)", "Read(./.env.*)", "Read(./secrets/**)"]
  }
}
```

Bash rules match the whole command, and `*` is a wildcard. For an approved hook, add `"hooks": { "PostToolUse": [{ "matcher": "Edit|Write", "hooks": [{ "type": "command", "command": "<existing formatter>" }] }] }`.

## Verify it loaded

1. Start `claude` in the project and run `/context all`: `CLAUDE.md` and `AGENTS.md` appear under **Memory files**.
2. Run `/skills` and `/agents` to see the project skills and subagents.
3. Ask: "What are the build and test commands for this project?" The answer must match `AGENTS.md`.
