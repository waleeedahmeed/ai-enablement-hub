# AI Enablement Hub

Make any project folder **AI-enabled** for **Claude Code, OpenAI Codex, GitHub Copilot and Cursor**. Run one command inside your project and choose your AI tools from a menu. The AI tool you already use then reads your source code, asks a few questions, shows a plan, and creates the context files those tools need to give accurate answers.

```
Which AI tools should this project be AI-enabled for?
  1) Claude Code
  2) OpenAI Codex
  3) GitHub Copilot
  4) Cursor
  5) All of the above
Enter numbers separated by commas: 1,3
```

Everything it writes comes from your actual code or your answers. Nothing is written until you approve the plan.

---

## What you need (one time per machine)

1. **Node.js 18 or later.** Check with `node --version`. Install from https://nodejs.org if it's missing.
2. **Internet access to GitHub.** The repository is public, so no GitHub account or sign-in is needed.
3. **At least one AI coding tool** to do the analysis:

| Tool | Install (Windows PowerShell) |
|---|---|
| Claude Code | `irm https://claude.ai/install.ps1 \| iex` |
| OpenAI Codex CLI | `npm install -g @openai/codex` |
| GitHub Copilot CLI | `winget install GitHub.Copilot` |
| Cursor (Grok Build CLI) | `irm https://x.ai/cli/unified/install.ps1 \| iex` |
| No command-line tool | Use the chat in VS Code (Copilot) or the Cursor editor; choose "My IDE chat" in the menu |

Sign in to the tool once after installing it, by running `claude`, `codex`, `copilot` or `grok`.

The tool that **does the analysis** doesn't have to be one of the tools you **generate files for**. For example, you can use Copilot CLI to make a project ready for Claude Code and Cursor.

---

## AI-enable a project (each project)

### 1. Back up your work

```powershell
cd "C:\path\to\your-project"
git add -A; git commit -m "Before AI enablement"
```

Or copy the folder if it doesn't use git.

### 2. Run the command

```powershell
npx github:waleeedahmeed/ai-enablement-hub
```

This works the same in PowerShell, Command Prompt, macOS and Linux. It always downloads the latest version, so there's nothing to update.

### 3. Answer the three menu questions

| Question | What to choose |
|---|---|
| Which AI tools should this project be AI-enabled for? | One or more, e.g. `1,3`, or `5` for all |
| Which AI tool should analyze the project and write the files? | Any tool installed on your machine (the launcher detects them), or "My IDE chat" |
| What do you want to do? | Create (first time), Update, or Audit |

The launcher installs the skill for the chosen tool and opens that tool in your project. If you picked "My IDE chat", it prints a line to paste into a new agent-mode chat in VS Code or Cursor instead.

### 4. Work with the AI tool

| Phase | What happens | What you do |
|---|---|---|
| Discovery | Reads manifests, configs, CI, docs and sample code | Approve read prompts if asked |
| Interview | Asks up to 8 questions the code can't answer | Answer them |
| **Plan** | Shows every file it will create, per tool, with reasons | **Review it.** Reply `approve`, or ask for changes |
| Generate | Writes the files | Approve the write prompts |
| Validate and report | Checks commands, paths, formats and secrets, then lists the files and anything unverified | Read it |

### 5. Review and commit

1. Read `AGENTS.md` like a new teammate would, and fix anything wrong.
2. Add the facts listed as **UNVERIFIED** in the report.
3. Follow the "verify it loaded" steps the report gives for each tool.
4. Commit the new files.

---

## What gets created

**Every project gets** `AGENTS.md`, the shared project context. Codex, Copilot and Cursor read it directly; Claude Code reads it through `CLAUDE.md`. Large projects may also get `docs/ai/architecture.md`.

**Then, for each tool you selected:**

| Tool | Files |
|---|---|
| Claude Code | `CLAUDE.md`, `.claude/rules/*.md`, `.claude/agents/*.md`, `.claude/skills/`, `.claude/settings.json` |
| OpenAI Codex | Nested `AGENTS.md` per folder, `.agents/skills/`, `.codex/agents/*.toml`, optional `.codex/rules/` |
| GitHub Copilot | `.github/copilot-instructions.md`, `.github/instructions/*.instructions.md`, `.github/agents/*.agent.md` |
| Cursor | `.cursor/rules/*.mdc`, `.cursor/agents/*.md` |

Hooks and MCP server config are created only if you approve them during the interview.

---

## Command options

Skip the menu by passing answers directly:

```powershell
npx github:waleeedahmeed/ai-enablement-hub --targets claude,copilot --engine codex --mode create
npx github:waleeedahmeed/ai-enablement-hub --targets all --engine claude --mode audit
npx github:waleeedahmeed/ai-enablement-hub --help
```

| Option | Values |
|---|---|
| `--targets` | `claude`, `codex`, `copilot`, `cursor` (comma-separated) or `all` |
| `--engine` | `claude`, `codex`, `copilot`, `grok`, `cursor` (legacy `cursor-agent`), or `ide` |
| `--mode` | `create`, `update`, `audit` |
| `--project` | Project folder (default: current folder) |
| `--yes` | Skip the uncommitted-changes warning |
| `--install-only` | Install the skill for all tools and exit |

## Using it without the launcher

The skill is a standard [Agent Skill](https://agentskills.io), so it can also be installed with common tools:

```powershell
npx skills add waleeedahmeed/ai-enablement-hub -g          # any supported AI tool
claude plugin install ai-enablement --marketplace waleeedahmeed/ai-enablement-hub   # Claude Code plugin
```

Then, in any tool's chat inside your project, type `/ai-enable-project targets=claude,cursor mode=create`. In Codex, type `$ai-enable-project ...` instead.

## Troubleshooting

| Problem | Fix |
|---|---|
| `npx` isn't recognized | Install Node.js, then reopen the terminal |
| Repository not found | Check the spelling: `waleeedahmeed/ai-enablement-hub`. If a company network blocks GitHub, ask IT to allow `github.com` and `codeload.github.com` |
| Your AI tool isn't in the menu | Install it and reopen the terminal, or choose "My IDE chat" |
| The tool doesn't recognize `/ai-enable-project` | Restart the tool. In Codex use `$ai-enable-project`. Or type: "Use the ai-enable-project skill to AI-enable this project" |
| A generated command is wrong | Edit `AGENTS.md`, or tell the AI "The test command is X; update the AI files" |
| You want to undo | If you committed first: `git status` shows the new files; delete them and run `git restore .` |

---

Maintainers: see [docs/MAINTAINER-GUIDE.md](docs/MAINTAINER-GUIDE.md).
