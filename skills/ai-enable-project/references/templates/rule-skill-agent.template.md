# Content templates for rules, skills and subagents

<!-- Generator notes: these define the CONTENT. Wrap it in each target's file format (path, frontmatter, extension) as described in references/targets/<target>.md. Replace every <placeholder> with evidence-backed content or delete the line. -->

## Path-scoped rule (one topic)

Define once: `topic` (kebab-case file name), `globs` (list), `description` (one line), plus a body:

```markdown
# <Area> rules

- <Concrete rule, pointing to a reference file to copy the pattern from: `path/to/example`>
- <Concrete rule>
```

Rendered as:

- Claude: `.claude/rules/<topic>.md` with `paths:` (YAML list)
- Copilot: `.github/instructions/<topic>.instructions.md` with `applyTo: "<glob>,<glob>"`
- Cursor: `.cursor/rules/<topic>.mdc` with `description`, `globs`, `alwaysApply: false`
- Codex: `<dir>/AGENTS.md` in the governed directory, or a section in the root `AGENTS.md`

## Shared skill: `<skills-folder>/<verb-noun>/SKILL.md`

```markdown
---
name: <verb-noun>
description: <What it does, in one sentence>. Use when <trigger situation>.
---

# <Title>

1. Read the reference implementation at `<path>`.
2. Create `<path pattern>` following the same structure.
3. Register it in `<path>` (<what to add>).
4. Add a test at `<path pattern>` using `<framework>`.
5. Run `<lint cmd>` and `<test cmd>`; fix failures.
6. Report the files changed.
```

Use only portable frontmatter (`name`, `description`, optionally `license`, `compatibility`, `metadata`, `allowed-tools`) so every selected tool can load it.

## Subagent (one role)

Define once: `name`, `description` ("<What it does>. Use after/when <situation>."), `access` (read-only or read-write), plus this body:

```markdown
You are the <role> for <project>, a <one-line description>.

Before starting, read `AGENTS.md` for stack, commands and conventions.

Checklist:
- <Project-specific check 1, citing the convention source>
- <Project-specific check 2>
- Run `<cmd>` to verify.

Output: <format, e.g. findings grouped by Critical / Warning / Suggestion with file:line>.
```

Rendered as:

- Claude: `.claude/agents/<name>.md` (read-only access: `tools: Read, Glob, Grep`)
- Copilot: `.github/agents/<name>.agent.md` (read-only access: `tools: ["read", "search"]`)
- Cursor: `.cursor/agents/<name>.md` (read-only access: `readonly: true`)
- Codex: `.codex/agents/<name>.toml` with the body in `developer_instructions`
