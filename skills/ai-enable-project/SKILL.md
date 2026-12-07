---
name: ai-enable-project
description: Analyzes the current source code folder and generates evidence-based AI context files for the AI coding tools the user chooses (Claude Code, OpenAI Codex, GitHub Copilot, Cursor), such as AGENTS.md, CLAUDE.md, Copilot instructions, Cursor rules, skills and subagents. Use only when the user explicitly asks to AI-enable a project, set up or refresh AI agent instruction files, or audit them.
license: MIT
compatibility: Agent Skills standard. Works in Claude Code, OpenAI Codex, GitHub Copilot (CLI, VS Code) and Cursor. Needs file read and write tools.
metadata:
  version: "2.2.3"
---

# AI-enable this project

Generate the files that let AI coding tools understand this project accurately. Work through the phases in order. Never skip the approval gate in Phase 3.

All paths in this skill such as `references/...` are relative to the folder containing this `SKILL.md`.

## Options

Read options from the user's request (for example `targets=claude,copilot mode=update`):

| Option | Values | Default |
|---|---|---|
| `targets` | any of `claude`, `codex`, `copilot`, `cursor`, or `all` | ask the user |
| `mode` | `create`, `update` (refresh existing files), `audit` (report only; write nothing) | `create` |

If `targets` is missing, ask: "Which AI tools should this project be AI-enabled for? 1) Claude Code 2) OpenAI Codex 3) GitHub Copilot 4) Cursor 5) All". Allow several. Use your structured question tool if you have one; otherwise ask in chat and wait for the answer.

## Core principles

1. **Evidence only.** Every fact you write must come from a file you read or an answer from the user. Never invent commands, versions, paths or conventions. If unsure, ask or leave it out.
2. **Specific beats generic.** Write "Run `npm run test:unit` before committing", not "Write tests". Leave out what a competent engineer or model already knows.
3. **One source of truth.** `AGENTS.md` holds the shared project context. Tool-specific files add only what that tool needs and never repeat `AGENTS.md`.
4. **Small always-loaded context.** Always-loaded files stay under 200 lines. Put area-specific rules in path-scoped files and multi-step procedures in skills.
5. **Never destroy existing work.** Merge into existing AI files; never silently overwrite. Summarize every change to an existing file.
6. **No secrets.** Never copy values from `.env`, credentials, keys, tokens or connection strings. Reference variable names only.

## Phase 0: Preflight

1. Resolve `targets` and `mode` (see Options).
2. Find existing AI files: `AGENTS.md`, `AGENTS.override.md`, `CLAUDE.md`, `CLAUDE.local.md`, `GEMINI.md`, `.claude/**`, `.mcp.json`, `.agents/**`, `.codex/**`, `.github/copilot-instructions.md`, `.github/instructions/**`, `.github/agents/**`, `.github/prompts/**`, `.github/skills/**`, `.github/hooks/**`, `.vscode/mcp.json`, `.cursor/**`, `.cursorrules`, `.cursorignore`, `.windsurfrules`.
3. If AI files exist in `create` mode, tell the user and switch to `update` unless they object.
4. If the folder is a git repository with uncommitted changes, recommend committing first.

## Phase 1: Discovery (read-only)

Read `references/discovery-checklist.md` and gather every item it lists.

- For a large codebase (more than ~200 source files, or several apps/packages), split the scan across subagents if your tool supports them: stack and commands, architecture and layout, conventions and testing, and docs/CI/deployment. Each returns facts with the file path that proves each one.
- Record findings as `fact -> evidence path`. Mark anything uncertain as `UNVERIFIED`.
- Skip folders that aren't project source: dependencies (`node_modules`, `vendor`, `.venv`, `venv`), build output (`dist`, `build`, `out`, `coverage`), temporary or runtime data (`tmp`, `temp`, `.tmp*`, `cache`, `logs`, `uploads`, `backups`), third-party libraries copied into the source tree (a folder with its own `LICENSE`, manifest or `.github`), lockfiles, minified files, binaries, and SQL dumps over 1 MB.

## Phase 2: Interview (only what the code cannot reveal)

This is a separate step from the plan: ask the questions, wait for the answers, then build the plan. Don't fold the questions into the plan approval.

Ask 3-8 short questions in one batch, offering your best guess as the default for each. Cover only gaps, typically:

- Project purpose, business domain and main users, if the README doesn't explain them.
- Non-negotiable rules, such as "never edit X" or "money values are integers in cents".
- Protected areas: generated code, legacy modules, or files AI must not touch.
- How the project is run locally, tested and deployed, if no scripts or CI files show it.
- Which candidate skills and subagents from Phase 1 to generate (default: all candidates), and whether to add hooks or MCP config (default: no).

Skip this phase in `audit` mode.

## Phase 3: Plan and approval gate

Read `references/universal-standards.md`, then the target guide for each selected target:

| Target | Guide |
|---|---|
| `claude` | `references/targets/claude.md` |
| `codex` | `references/targets/codex.md` |
| `copilot` | `references/targets/copilot.md` |
| `cursor` | `references/targets/cursor.md` |

Present the plan as visible text the user can read before approving. Write it as a normal reply message, and if you ask for approval with a question or approval tool, also put the **complete plan text inside that question's message**. Some tools, such as GitHub Copilot CLI, only display the question text and hide anything that precedes a tool call. Never leave the plan only in your reasoning. The plan contains:

1. A file tree of every file to create or modify, marked `NEW` or `MODIFY`, grouped by `Shared` and then by each target.
2. One line per file stating its purpose and main evidence.
3. Proposed path-scoped rules, skills and subagents. These are part of the default output, not optional extras: propose every one justified by a pattern found in the codebase (at most 3 skills and 3 subagents), and say "none" only when no repeated workflow or distinct review role exists, giving the reason. Typical candidates are skills for adding an endpoint, a page or a database migration, and a project-aware `code-reviewer` subagent. Define each once; it is rendered into every selected target's format.
4. `UNVERIFIED` facts you plan to leave out.

In `audit` mode, output a scored report per selected target using `references/quality-checklist.md`, then stop.

**Stop and wait for explicit approval.** A question that only says "Approve this plan?" without the plan in it is not acceptable. Apply any changes the user requests.

## Phase 4: Generate

Generate in this order:

1. **Shared layer, always:** `AGENTS.md` using `references/templates/AGENTS.template.md`. Keep architecture to a 5-15 line overview; detailed project documentation is created by step 2 (`onboard-project`) in `docs/context/`. If `docs/context/README.md` already exists, keep or refresh the `## Project context` section that links to it.
2. **Shared skills:** write each approved skill once, to the skills folder chosen by the rule in `references/universal-standards.md`.
3. **Each selected target:** create the files its target guide lists, using `references/templates/rule-skill-agent.template.md` for content and the guide's format rules for file names and frontmatter. Render each approved path rule and subagent into that target's format with the same content.
4. **`.gitignore`:** append the personal/local files listed in the target guides if they are missing.

Delete template sections without evidence. Never leave placeholders, generator notes, or `TODO` text.

In `update` mode, edit existing files in place: keep the user's content, fix outdated facts, remove duplicates, add missing items, and bring equivalent rules back in sync across targets.

## Phase 5: Validate

Run every check in `references/quality-checklist.md` for the shared layer and each selected target. Fix failures before reporting.

## Phase 6: Report

Reply with:

1. A table of files created or modified: target, path, and purpose.
2. `UNVERIFIED` facts, so the user can add them.
3. For each selected target, the "Verify it loaded" steps from its target guide.
4. Reminders: review and commit the files; re-run with `mode=update` after major stack or structure changes; edit shared facts in `AGENTS.md` and keep equivalent rules in sync across tools.

## Phase 7: Offer step 2 (project onboarding)

If `docs/context/README.md` doesn't exist and the mode wasn't `audit`, ask: "Do you also want to run step 2, project onboarding? It creates a project knowledge base in `docs/context/` (architecture, codebase map, data model, API, features, conventions, development guide, glossary) so AI tools don't need to search the whole codebase."

- If yes, recommend starting a **new session** for best quality, and give the command in the syntax of the AI tool you are running in right now (not the target tools): `$onboard-project` in Codex, `/onboard-project` everywhere else. If the user prefers to continue now, read `../onboard-project/SKILL.md` (the sibling skill folder) and follow it.
- If no, tell them they can run it any time.
