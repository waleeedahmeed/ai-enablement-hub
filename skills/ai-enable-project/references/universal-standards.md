# Universal standards (all targets)

## Layered design

| Layer | Files | Read by |
|---|---|---|
| Shared context | `AGENTS.md` (root, plus nested `AGENTS.md` in sub-projects of a monorepo) | Codex, GitHub Copilot, Cursor natively; Claude Code via `@AGENTS.md` import in `CLAUDE.md` |
| Project knowledge base | `docs/context/*.md` (created by step 2, the `onboard-project` skill), indexed by `docs/context/README.md` and linked from `AGENTS.md` | Any tool, on demand |
| Shared skills | One skills folder (rule below) | Depends on folder |
| Tool adapters | Files in each target guide | That tool only |

Write each fact once, in the lowest layer that every selected tool reads. Tool adapters contain only tool-specific additions: path-scoped rules, subagents, permissions, hooks, MCP, and a short index of skills/agents.

## Which project skills folder each tool reads

| Folder | Claude Code | Codex | Copilot | Cursor |
|---|---|---|---|---|
| `.agents/skills/` | no | yes | yes | yes |
| `.claude/skills/` | yes | no | yes | yes (compatibility) |
| `.github/skills/` | no | no | yes | no |
| `.cursor/skills/` | no | no | no | yes |

Rule for writing approved skills:

- `claude` selected, `codex` not selected: write to `.claude/skills/<name>/SKILL.md`.
- Otherwise: write to `.agents/skills/<name>/SKILL.md`.
- Both `claude` and `codex` selected: write to `.agents/skills/` and an identical copy to `.claude/skills/`. Tell the user the two copies must stay identical.

Skill files follow the Agent Skills spec (agentskills.io): folder name = `name` (lowercase, hyphens), frontmatter `name` and `description` required. Optional portable fields: `license`, `compatibility`, `metadata`, `allowed-tools`. Use only these portable fields in shared skills. The body lists the steps; keep it under 500 lines and put detail in sibling files referenced by relative path.

## AGENTS.md rules

- Location: repository root. Add nested `AGENTS.md` only for sub-projects with different stack or commands.
- Under 200 lines, and well under Codex's default 32 KiB combined limit.
- Plain Markdown, no tool-specific syntax: no `@` imports, no slash commands, no frontmatter.
- Sections: identity, tech stack, commands, structure, conventions, testing, boundaries, workflow. Use only those with evidence.
- If the repository needs Codex code review rules, add a `## Code Review Rules` section.

## Content rules for every file

- Concrete and checkable: exact commands, exact paths, named reference files.
- No generic best practices, no long code samples, no frequently changing data.
- Reference sources of truth instead of copying long lists, for example "scripts are in `package.json`".
- Path-scoped rule = one topic, 3-15 bullets, each pointing to a reference file where possible.
- Subagent = one role, least-privilege tools, a project-specific checklist, and a defined output format. The body must tell it to read `AGENTS.md` first.

## Safety rules for every target

- Never write secret values. Name secret files so the tools can be told to avoid them.
- Never pre-approve destructive commands (delete, force-push, deploy, database drop) in any permission or config file.
- Add hooks only with explicit user approval, only calling tools already configured in the repository, and only in a form that runs on the team's OS.
- Never put credentials in MCP config; use environment variable references.
