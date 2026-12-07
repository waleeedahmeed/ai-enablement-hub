# Target guide: OpenAI Codex

Sources: https://developers.openai.com/codex (AGENTS.md, skills, subagents, config, rules, hooks). Docs now redirect to learn.chatgpt.com.

## Files to generate

| File | Required | Purpose |
|---|---|---|
| `AGENTS.md` (root) | yes (shared layer) | Codex's main instructions. Combined size of all loaded `AGENTS.md` files must stay under 32 KiB |
| `<dir>/AGENTS.md` | per approved path rule | Codex has no glob-scoped rules: put a rule for `src/api/**` in `src/api/AGENTS.md`. Codex combines files from the root down to the working directory |
| `.agents/skills/<name>/SKILL.md` | per approved skill | The only project skills folder Codex reads |
| `.codex/agents/<name>.toml` | per approved subagent | Custom agent definition |
| `.codex/rules/project.rules` | optional, if approved | Command policy: forbid destructive commands, allow verified ones |
| `.codex/config.toml` | only if MCP servers are approved | Project MCP servers |

Codex loads everything under project `.codex/` only after the user trusts the project.

## Path rule as nested AGENTS.md

Place the file in the directory the rule governs, such as `src/api/AGENTS.md`. Start with one line, `# Rules for src/api`, then the bullets. Keep it short; it adds to the 32 KiB budget whenever Codex works in that directory. If the rule targets a file type spread across the repo (for example `**/*.test.ts`), add it as a short section in the root `AGENTS.md` instead.

## Subagent: `.codex/agents/<name>.toml`

```toml
name = "code-reviewer"
description = "Reviews changed code against this project's conventions. Use after significant edits."
developer_instructions = """
You are the code reviewer for <project>. Read AGENTS.md first.
Checklist:
- <project-specific check>
Output: findings grouped by Critical, Warning, Suggestion with file:line.
"""
```

Required: `name`, `description`, `developer_instructions`. Optional: `model`, `model_reasoning_effort`. Sandbox, approval and MCP settings in an agent file don't override the parent session, so don't add them. Codex spawns subagents only when asked, so mention each agent in `AGENTS.md` under a "Subagents" line saying when to use it.

## Command rules: `.codex/rules/project.rules`

```python
prefix_rule(pattern = ["npm", "run", "test"], decision = "allow")
prefix_rule(pattern = ["git", "push", "--force"], decision = "forbidden")
```

Starlark syntax. Decisions are `allow`, `prompt` and `forbidden`, and the strictest match wins. Allow only commands verified in discovery.

## MCP: `.codex/config.toml`

```toml
[mcp_servers.docs]
url = "https://example.com/mcp"
```

Never write credentials here.

## Hooks

Codex supports `.codex/hooks.json` with PascalCase events (`PreToolUse`, `PostToolUse`, ...), but users must trust each hook through `/hooks`. Generate hooks only if explicitly approved, and tell the user to run `/hooks` to trust them.

## Verify it loaded

1. Trust the project when Codex asks, so `.codex/` loads.
2. Run `codex "Summarize the current instructions and list the instruction files you loaded."` The answer must include `AGENTS.md`.
3. Type `/skills` to see the project skills, and `$<skill-name>` to run one.
