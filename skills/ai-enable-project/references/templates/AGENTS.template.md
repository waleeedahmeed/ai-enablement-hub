# AGENTS.md template (tool-neutral; read by Codex, GitHub Copilot, Cursor, and Claude Code via import)

<!--
Generator notes (delete this comment block and the title line above from the output):
- Fill only sections with evidence. Delete empty sections.
- Under 200 lines. Concrete, checkable statements only.
- No tool-specific syntax (no @imports, no slash commands, no frontmatter).
- If skills or subagents were generated, add a short "## Skills and subagents" section listing each name and when to use it.
-->

# <Project name>

<One to three sentences: what it does, for whom, and the business domain.>

## Tech stack

- Language: <language and version>
- Framework: <framework and major version>
- Data: <database / ORM>
- Package manager: <npm | pnpm | composer | pip | ...>
- Key libraries: <only those an agent must know to write correct code>

## Commands

| Task | Command |
|---|---|
| Install | `<cmd>` |
| Dev server | `<cmd>` |
| Build | `<cmd>` |
| Test (all) | `<cmd>` |
| Test (single file) | `<cmd>` |
| Lint / format | `<cmd>` |
| Type-check | `<cmd>` |

## Project structure

```
<dir>/        # <what lives here>
<dir>/<sub>/  # <what lives here>
```

Entry points: `<path>`.

<!-- If docs/context/README.md exists (step 2), add the "## Project context" section described in the onboard-project skill. Otherwise omit it. -->

## Coding conventions

- <Naming rule seen in code, e.g. "React components: PascalCase files in `src/components/`">
- <Error handling / response shape pattern with an example file path>
- <Formatting is enforced by <tool>; run `<cmd>` and do not hand-format>

## Testing

- Tests live in `<path>` and are named `<pattern>`.
- <Fixture/factory/mocking approach>
- New behavior needs a test; run `<single-test command>` before finishing.

## Boundaries

- Never edit: `<generated / vendored paths>`
- Never read or print: `<secret files>`. Use the variable names in `<.env.example>`.
- Ask before: <schema migrations, dependency upgrades, public API changes, ...>

## Workflow

- <Branch / commit message convention>
- Before finishing a task: <lint, test and build commands>
