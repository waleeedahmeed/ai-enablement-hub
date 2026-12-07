# Target guide: Cursor

Sources: https://cursor.com/docs, now redirecting to https://docs.grok.com/build (Cursor's agent product is branded Grok Build). It has two surfaces: the editor's **Agents Window** reads `.cursor/`, and the **terminal UI** (`grok`) reads `.grok/` plus compatible files.

Both surfaces read `AGENTS.md` (root and nested), so the shared layer already covers project context. The editor ignores `.md` files in `.cursor/rules/`, and the terminal UI ignores `.mdc` files.

## Files to generate

| File | Required | Purpose |
|---|---|---|
| `.cursor/rules/<topic>.mdc` | per approved path rule | Editor rules, auto-attached by `globs` |
| `.agents/skills/` or `.claude/skills/` | per approved skill | The editor reads both folders and `.cursor/skills/`; follow the shared skills-folder rule |
| `.cursor/agents/<name>.md` | per approved subagent | Subagent |
| `.cursor/mcp.json` | only if MCP servers are approved | Project MCP servers |
| `.cursor/hooks.json` | only if hooks are approved | Editor hooks |

Don't generate an always-apply rule that repeats `AGENTS.md`. Don't generate `.cursor/commands/`; commands are being migrated to skills. Don't generate the legacy `.cursorrules`; migrate it into `AGENTS.md` and `.mdc` rules if it exists.

## Path rule: `.cursor/rules/<topic>.mdc`

```markdown
---
description: API handler conventions
globs: src/api/**/*.ts
alwaysApply: false
---

- <rule>
```

The `.mdc` extension is required. Separate multiple globs with commas: `src/**/*.ts, src/**/*.tsx`. With `globs` set, the rule attaches when a matching file is in context. With only `description`, the agent decides when it's relevant. Keep rules under 500 lines, and reference example files with `@path/to/file`.

## Subagent: `.cursor/agents/<name>.md`

```markdown
---
name: code-reviewer
description: Reviews changed code against this project's conventions. Use after significant edits.
model: inherit
readonly: true
---

You are the code reviewer for <project>. Read `AGENTS.md` first. Checklist: ...
```

All fields are optional; always set `name` and `description`. Use `readonly: true` for reviewers and auditors.

## MCP: `.cursor/mcp.json`

```json
{ "mcpServers": { "playwright": { "command": "npx", "args": ["@playwright/mcp@latest"] } } }
```

Remote servers use `{ "url": "...", "headers": {} }`. Reference secrets through `env`, never literal values.

## Hooks: `.cursor/hooks.json`

```json
{ "version": 1, "hooks": { "afterFileEdit": [{ "command": "<existing formatter command>", "timeout": 30 }] } }
```

Events are camelCase, such as `afterFileEdit`, `beforeShellExecution` and `stop`. Hooks run from the project root, and through PowerShell on Windows.

## Verify it loaded

1. Open the project in Cursor and go to **Customize** (or Settings > Rules): the project rules, skills and subagents are listed.
2. In Agent chat, ask "What are the test commands for this project?" The answer must match `AGENTS.md`.
3. Open a file matching a rule's `globs` and confirm that rule appears in the chat context.
