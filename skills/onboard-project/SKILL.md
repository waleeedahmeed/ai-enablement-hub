---
name: onboard-project
description: Builds a project knowledge base in docs/context/ (overview, architecture, codebase map, data model, API, features, conventions, development, glossary and more) from the source code, then links it from AGENTS.md, so AI coding tools stop re-scanning the whole repository. Use only when the user explicitly asks to onboard a project, create or refresh project context documentation, or audit it.
license: MIT
compatibility: Agent Skills standard. Works in Claude Code, OpenAI Codex, GitHub Copilot (CLI, VS Code) and Cursor. Needs file read and write tools.
metadata:
  version: "2.2.3"
---

# Onboard this project (step 2: project knowledge base)

Create focused, evidence-based documents that let any developer or AI agent find their way around this project without searching the whole codebase. This is step 2. Step 1, the `ai-enable-project` skill, creates `AGENTS.md` and the files for each AI tool.

All paths in this skill such as `references/...` are relative to the folder containing this `SKILL.md`. Paths written into the generated documents are relative to the repository root.

## Options

Read options from the user's request (for example `mode=update only=data-model,api`):

| Option | Values | Default |
|---|---|---|
| `mode` | `create`, `update` (refresh stale documents), `audit` (report only; write nothing) | `create` |
| `only` | comma-separated document ids from `references/doc-catalog.md` | every applicable document |

## Core principles

1. **Evidence only.** Every statement comes from a file you read or from the user's answers. Cite source paths. Mark anything uncertain as `UNVERIFIED`, or leave it out.
2. **One document, one purpose.** Each document answers one question, set out in the catalog. Don't repeat content across documents; link to it instead.
3. **Index, don't copy.** Point to the files that hold the truth (a route file, a migration, a model). Never paste large code, full schemas or full API payloads.
4. **Focused work.** Generate one document at a time and finish it before starting the next. Don't hold the whole codebase in context.
5. **No secrets.** Never write values from `.env`, configuration or credential files; use variable names only. Describe security weaknesses at a high level, without step-by-step exploitation details.
6. **Never destroy existing work.** Reuse and link existing documentation, such as `README.md`, `docs/` and ADRs, instead of duplicating it. Merge into existing `docs/context/` files.

## Phase 0: Preflight

1. Resolve `mode` and `only`.
2. Look for existing documentation: `README*`, `CONTRIBUTING*`, `ARCHITECTURE*`, `docs/**`, ADR folders (`docs/adr`, `docs/decisions`), OpenAPI specs, and `docs/context/**`.
3. If `docs/context/` exists in `create` mode, switch to `update` unless the user objects.
4. If `AGENTS.md` is missing, tell the user that step 1 (`ai-enable-project`) creates it and wires these documents into every AI tool. Continue only if they agree; Phase 4 then creates a minimal `AGENTS.md` holding only the context map.

## Phase 1: Inventory (read-only, shallow)

Build a quick map. Don't read deeply yet:

- Stack, top-level folders, entry points, manifests and configuration files.
- Whether the project has a database (schema, migrations, models), HTTP endpoints (routes, controllers, endpoint files), user roles or authentication, external services, and more than about 5 distinct features.
- Existing documentation to reuse.

Skip folders that aren't project source: dependencies (`node_modules`, `vendor`, `.venv`, `venv`, `packages` caches), build output (`dist`, `build`, `out`, `coverage`), temporary or runtime data (`tmp`, `temp`, `.tmp*`, `cache`, `logs`, `uploads`, `storage/app`, `backups`), and third-party libraries copied into the source tree (a folder with its own `LICENSE`, `composer.json`/`package.json` or `.github`). Also skip minified files, lockfiles, binaries, and SQL dumps over 1 MB (read schema and migration files instead).

Use the inventory to decide which documents in `references/doc-catalog.md` apply.

## Phase 2: Plan, interview and approval

Read `references/doc-catalog.md`.

Present the following as visible text: write it as a normal reply message, and if you then ask with a question or approval tool, also put the complete document list and questions inside that question's message. Some tools, such as GitHub Copilot CLI, only display the question text. Never leave it only in your reasoning:

1. The document list. For each, show `CREATE`, `UPDATE` or `SKIP` with a one-line reason, its main evidence sources, and an estimated size.
2. Up to 8 short questions in one batch, covering only what the code can't answer:
   - product purpose and users
   - roles
   - business rules
   - how to run locally and how to deploy
   - how changes are tested
   - known problem areas
   - domain terms

   Offer your best guess as the default for each.

**Stop and wait for explicit approval.** In `audit` mode skip the questions, score every existing document using `references/doc-quality.md`, report, and stop.

## Phase 3: Generate, one document at a time

Follow the order and section structure in `references/doc-catalog.md`. For each approved document:

1. Read its evidence sources deeply. For a large project, delegate one document per subagent if your tool supports it, passing the catalog entry and the inventory.
2. Write the document with the standard header described in the catalog.
3. Check it against the per-document checks in `references/doc-quality.md`, and fix it before moving on.
4. Later documents may cite earlier ones, instead of re-reading the same code.

In `update` mode, compare each document's **Last verified** date and **Sources** with the current code (if git is available, use `git log --since=<date> -- <sources>`). Update only stale sections, keep the user's edits, and refresh the date.

## Phase 4: Wire the documents into the AI tools

1. Write `docs/context/README.md`, the index, as described in the catalog.
2. In `AGENTS.md`, add or replace a `## Project context` section that contains:
   - the context map table: the task or area, then the document to read first. It must contain a row for **every** generated document, including `overview.md` and `decisions/`, so tools that only read `AGENTS.md` know each document exists;
   - the rule: "Before working in an area, read its context document. When a change alters routes, tables, folders, features, setup or conventions, update the matching `docs/context/` document in the same change."

   Keep this section under 25 lines.
3. If `.github/copilot-instructions.md` exists, add one line pointing to `docs/context/README.md`. Don't edit other tool files; they already load `AGENTS.md`.

## Phase 5: Validate

Run the whole-set checks in `references/doc-quality.md`: links resolve, paths exist, there is no duplication across documents, sizes are within limits, and there are no secrets. Fix failures.

## Phase 6: Report

Reply with:

1. A table of each document, its status (created, updated or skipped), its line count and its purpose.
2. `UNVERIFIED` items the user should fill in.
3. A test the user can run: start a new AI session and ask "Using the project context docs, where would I change <a real feature>?" The answer should cite `docs/context/` without searching the whole repository.
4. Reminders: review and commit the documents. Re-run with `mode=update` after big changes, or monthly. Use `only=<doc>` to refresh a single document.
