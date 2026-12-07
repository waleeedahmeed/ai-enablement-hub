# Target guide: GitHub Copilot

Sources: https://docs.github.com/en/copilot (customization cheat sheet, custom instructions, custom agents, skills, hooks) and https://code.visualstudio.com/docs/agents (MCP).

Copilot reads `AGENTS.md` (nearest file wins) on the surfaces that support agent instructions. Copilot code review and some IDE features rely on `.github/copilot-instructions.md`, so generate a short one.

## Files to generate

| File | Required | Purpose |
|---|---|---|
| `.github/copilot-instructions.md` | yes | Short repository-wide instructions: 2-line summary, exact build/test/lint commands, top conventions, a pointer to `AGENTS.md`. Under 60 lines; don't copy the rest of `AGENTS.md` |
| `.github/instructions/<topic>.instructions.md` | per approved path rule | Path-specific instructions with `applyTo` |
| `.agents/skills/` or `.claude/skills/` | per approved skill | Copilot reads both folders and `.github/skills/`; follow the shared skills-folder rule |
| `.github/agents/<name>.agent.md` | per approved subagent | Custom agent |
| `.mcp.json` (workspace root) | only if MCP servers are approved | `mcpServers` object. Same file Claude Code uses, so write it once |
| `.github/hooks/<name>.json` | only if hooks are approved | Lifecycle hooks |

Don't generate `.github/prompts/*.prompt.md`; prompt files are being retired in favor of skills. Don't generate `.vscode/mcp.json` for new setups.

## Path rule: `.github/instructions/<topic>.instructions.md`

```markdown
---
applyTo: "src/api/**/*.ts"
---

# API rules
- <rule>
```

Separate multiple globs with commas in one string: `"**/*.ts,**/*.tsx"`. Add `excludeAgent: "code-review"` or `excludeAgent: "cloud-agent"` only when a rule must not apply to that agent.

## Custom agent: `.github/agents/<name>.agent.md`

```markdown
---
name: code-reviewer
description: Reviews changed code against this project's conventions.
tools: ["read", "search", "execute"]
---

You are the code reviewer for <project>. Read `AGENTS.md` first.
Checklist:
- <project-specific check>
Output: findings grouped by Critical, Warning, Suggestion with file:line.
```

Only `description` is required. Tool aliases: `read`, `edit`, `search`, `execute`, `agent`, `web`, `todo`; omit `tools` for all tools. Give reviewers no `edit`. Body under 30,000 characters. File names may use only letters, digits, `.`, `-` and `_`.

## Hooks: `.github/hooks/<name>.json`

```json
{
  "version": 1,
  "hooks": {
    "postToolUse": [
      { "type": "command", "bash": "<formatter for macOS/Linux>", "powershell": "<formatter for Windows>", "timeoutSec": 30 }
    ]
  }
}
```

Events are camelCase. Provide both `bash` and `powershell` when the team uses mixed OSes; the cloud agent runs only `bash` or `command`.

## MCP: `.mcp.json`

```json
{ "mcpServers": { "playwright": { "command": "npx", "args": ["@playwright/mcp@latest"] } } }
```

## Verify it loaded

1. VS Code: open Copilot Chat in Agent mode and ask "Which instruction files are you using?" The references list shows `.github/copilot-instructions.md` or `AGENTS.md`.
2. Copilot CLI: run `copilot`, then `/skills list` and `/agent` to see project skills and agents.
3. On GitHub.com, assign a small issue to the Copilot cloud agent and check that it follows the documented commands.
