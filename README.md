# AI Enablement Hub

Make any project folder **AI-ready** for **Claude Code, OpenAI Codex, GitHub Copilot and Cursor**, in two focused steps:

| Step | What it creates | Why |
|---|---|---|
| **1. AI tool setup** | `AGENTS.md`, plus files for the AI tools you choose (`CLAUDE.md`, Copilot instructions, Cursor rules, skills, subagents, settings) | Every AI tool loads these automatically, so it knows your stack, commands, conventions and boundaries |
| **2. Project onboarding** | A project knowledge base in `docs/context/`: architecture, codebase map, data model, API, features, conventions, development guide, glossary and more | AI tools read the right document for a task instead of searching the whole codebase every time |

Run one command inside your project and pick from a menu. The AI tool you already use reads your source code, asks a few questions, shows a plan, and only writes files after you approve. Everything it writes comes from your actual code or your answers.

---

## What you need (one time per machine)

1. **Node.js 18 or later.** Check with `node --version`. Install from https://nodejs.org if it's missing.
2. **Internet access to GitHub.** The repository is public, so no GitHub account or sign-in is needed.
3. **At least one AI coding tool** to do the work:

| Tool | Install (Windows PowerShell) |
|---|---|
| Claude Code | `irm https://claude.ai/install.ps1 \| iex` |
| OpenAI Codex CLI | `npm install -g @openai/codex` |
| GitHub Copilot CLI | `winget install GitHub.Copilot` |
| Cursor (Grok Build CLI) | `irm https://x.ai/cli/unified/install.ps1 \| iex` |
| No command-line tool | Use the chat in VS Code (Copilot) or the Cursor editor; choose "My IDE chat" in the menu |

Sign in to the tool once after installing it, by running `claude`, `codex`, `copilot` or `grok`.

The tool that **does the work** doesn't have to be one of the tools you **generate files for**. For example, you can use Copilot CLI to make a project ready for Claude Code and Cursor.

---

## Quick start

Open a terminal in your project's top-level folder, back it up, and run the launcher:

```powershell
cd "C:\path\to\your-project"
git add -A; git commit -m "Before AI enablement"      # or copy the folder if it doesn't use git
npx github:waleeedahmeed/ai-enablement-hub
```

If Windows PowerShell says scripts are disabled, use `npx.cmd` instead of `npx`. The command always downloads the latest version, so there's nothing to update.

The menu:

```
What do you want to do?
  1) Step 1 - AI tool setup: AGENTS.md + files for the AI tools you choose
  2) Step 2 - Project onboarding: knowledge base in docs/context/
  3) Update step 1 files (keeps your edits)
  4) Update step 2 docs (refreshes stale documents)
  5) Audit step 1 files (report only, changes nothing)
  6) Audit step 2 docs (report only, changes nothing)
```

Run **step 1 first**, then **step 2**. At the end of step 1 the AI offers to start step 2. For the best quality, start step 2 in a new session.

---

## Every command and what it creates

Run all of these inside the project folder.

| # | Command | What happens | Files created or changed |
|---|---|---|---|
| 1 | `npx github:waleeedahmeed/ai-enablement-hub --mode setup --targets all` | **Step 1.** Scans the code, interviews you, shows a plan, then writes the AI tool files | `AGENTS.md` and the per-tool files (see Step 1 below) |
| 2 | `npx github:waleeedahmeed/ai-enablement-hub --mode onboard` | **Step 2.** Builds the knowledge base one document at a time, then links it from `AGENTS.md` | `docs/context/*.md`; adds a "Project context" section to `AGENTS.md` |
| 3 | `npx github:waleeedahmeed/ai-enablement-hub --mode update --targets all` | Refreshes step 1 files after stack or structure changes, keeping your edits | Modifies existing step 1 files |
| 4 | `npx github:waleeedahmeed/ai-enablement-hub --mode update-docs` | Finds outdated documents and refreshes only what changed | Modifies `docs/context/*.md` |
| 5 | `npx github:waleeedahmeed/ai-enablement-hub --mode update-docs --only api,data-model` | Rebuilds only the named documents | Only those documents |
| 6 | `npx github:waleeedahmeed/ai-enablement-hub --mode audit --targets all` | Scores step 1 files for accuracy, format and safety | None (report only) |
| 7 | `npx github:waleeedahmeed/ai-enablement-hub --mode audit-docs` | Scores the knowledge base for accuracy and staleness | None (report only) |
| 8 | `npx github:waleeedahmeed/ai-enablement-hub --install-only` | Installs both skills for every AI tool, then exits | Skill folders in your user profile only |

Inside an AI tool's chat you can call the skills directly. In Codex, use `$` instead of `/`.

| Chat command | Same as |
|---|---|
| `/ai-enable-project targets=claude,copilot mode=create` | #1 |
| `/onboard-project` | #2 |
| `/onboard-project mode=update only=api` | #5 |
| `/onboard-project mode=audit` | #7 |

---

## Step 1: AI tool setup

`AGENTS.md` is always created: the shared, always-loaded project brief covering stack, commands, structure, conventions and boundaries. Codex, Copilot and Cursor read it directly; Claude Code reads it through `CLAUDE.md`. Then, for each tool you select:

| Tool | Files |
|---|---|
| Claude Code | `CLAUDE.md`, `.claude/rules/*.md`, `.claude/agents/*.md`, `.claude/skills/`, `.claude/settings.json` |
| OpenAI Codex | `AGENTS.md` files inside specific folders, `.agents/skills/`, `.codex/agents/*.toml`, optional `.codex/rules/` |
| GitHub Copilot | `.github/copilot-instructions.md`, `.github/instructions/*.instructions.md`, `.github/agents/*.agent.md` |
| Cursor | `.cursor/rules/*.mdc`, `.cursor/agents/*.md` |

Hooks and MCP server config are created only if you approve them.

## Step 2: Project onboarding (`docs/context/`)

```
docs/context/
├── README.md          Index: which document to read for which task (always)
├── overview.md        What the product does, users and roles, key journeys, business rules
├── architecture.md    Components, request flow, cross-cutting concerns (Mermaid diagrams)
├── codebase-map.md    Folder by folder responsibilities, entry points, "to change X look in Y"
├── conventions.md     Coding patterns per layer, with reference files to copy
├── development.md     Setup, configuration, run, test, debug, database changes, deploy, adding a feature
├── glossary.md        Domain terms and what they are called in the code
├── known-issues.md    Fragile areas, legacy code, gotchas
├── data-model.md      Tables, relations (ER diagram), migrations          (if there is a database)
├── api.md             Endpoint index: method, path, handler file, auth    (if there are endpoints)
├── features.md        Feature, then UI file, backend handler and tables   (if there are more than ~5 features)
├── security.md        Authentication, roles and permissions, sensitive areas   (if there is auth)
├── integrations.md    External services and their configuration           (if any)
└── decisions/         Architecture decision records (ADRs)                (if decisions are confirmed)
```

Each document starts with **Purpose**, **Read when**, **Last verified** and **Sources** lines, stays under 300-500 lines, and points to files instead of copying code. Step 2 also adds a short **Project context** map to `AGENTS.md`, so every AI tool knows which document to open for a task. It also adds a rule that whoever changes the code updates the matching document.

---

## After each step

1. Read the generated files like a new teammate would, and fix anything wrong.
2. Fill in anything the report marks as **UNVERIFIED**.
3. Follow the "verify it loaded" steps in the report.
4. Commit the files.
5. Test it: start a new AI session and ask "Using the project context docs, where would I change <a real feature>?" The answer should cite `docs/context/` instead of searching everywhere.

---

## Command options

| Option | Values |
|---|---|
| `--mode` | `setup` (default), `onboard`, `update`, `update-docs`, `audit`, `audit-docs` |
| `--targets` | Step 1 only: `claude`, `codex`, `copilot`, `cursor` (comma-separated) or `all` |
| `--only` | Step 2 only: `codebase-map`, `architecture`, `data-model`, `api`, `features`, `conventions`, `development`, `security`, `integrations`, `glossary`, `overview`, `known-issues`, `decisions` |
| `--engine` | `claude`, `codex`, `copilot`, `grok`, `cursor` (legacy `cursor-agent`), or `ide` |
| `--project` | Project folder (default: current folder) |
| `--yes` | Skip the uncommitted-changes warning |
| `--approve` | `auto`: the AI tool reads, edits files and runs safe commands inside the project without asking each time. File deletion, `git push`/`reset`/`clean` and `.env` edits stay blocked, and Copilot keeps file access limited to the project folder. `ask`: the tool asks before every action. The menu asks you if you leave it out |
| `--install-only` | Install both skills for all tools and exit |
| `--help` | Show help |

## Using it without the launcher

Both skills are standard [Agent Skills](https://agentskills.io):

```powershell
npx skills add waleeedahmeed/ai-enablement-hub -g          # any supported AI tool
claude plugin install ai-enablement --marketplace waleeedahmeed/ai-enablement-hub   # Claude Code plugin
```

Then use the chat commands listed above.

## Troubleshooting

| Problem | Fix |
|---|---|
| `npx` isn't recognized | Install Node.js, then reopen the terminal |
| "running scripts is disabled" | Use `npx.cmd` instead of `npx` |
| Repository not found | Check the spelling: `waleeedahmeed/ai-enablement-hub`. If a company network blocks GitHub, ask IT to allow `github.com` and `codeload.github.com` |
| Your AI tool isn't in the menu | Install it and reopen the terminal, or choose "My IDE chat" |
| The tool doesn't recognize `/ai-enable-project` or `/onboard-project` | Restart the tool. In Codex use `$`. Or type: "Use the onboard-project skill on this project" |
| Step 2 is slow on a big project | Build it in parts: `--mode onboard --only codebase-map,architecture`, then the rest with `--mode update-docs --only ...` |
| A generated fact is wrong | Edit the file, or tell the AI "X is wrong, it's Y; update the context docs" |
| The AI tool asks permission for every command | Choose "Auto-approve" in the menu, or add `--approve auto`. In Cursor/Grok, pick "allow for this session" at the first prompt. You still review the plan before anything is written |
| You want to undo | If you committed first: `git status` shows the new files; delete them and run `git restore .` |

---

Maintainers: see [docs/MAINTAINER-GUIDE.md](docs/MAINTAINER-GUIDE.md).
