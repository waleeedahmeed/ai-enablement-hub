# Maintainer guide

How the AI Enablement Hub is built, tested, published and updated.

## Design

```
ai-enablement-hub/
├── cli/ai-enable.mjs              # Launcher: menu, detects tools, installs skill, starts the tool
├── package.json                   # Makes `npx github:waleeedahmeed/ai-enablement-hub` work (no npm publishing)
├── skills/ai-enable-project/      # The tool-neutral Agent Skill (the actual logic)
│   ├── SKILL.md                   # Workflow: options, discovery, interview, plan, generate, validate
│   └── references/
│       ├── discovery-checklist.md     # What to read in any codebase
│       ├── universal-standards.md     # AGENTS.md rules, skills-folder rule, safety rules
│       ├── targets/                   # One output spec per AI tool
│       │   ├── claude.md  codex.md  copilot.md  cursor.md
│       ├── quality-checklist.md       # Validation and audit scoring
│       └── templates/                 # AGENTS.md + rule/skill/subagent content templates
├── .claude-plugin/                # Optional: lets Claude Code users install it as a plugin
├── test/                          # Launcher unit tests (npm test)
├── README.md                      # Colleague instructions
└── docs/MAINTAINER-GUIDE.md
```

Three design decisions:

1. **One skill, any tool.** The skill follows the open Agent Skills standard (agentskills.io), so the same `SKILL.md` runs in Claude Code, Codex, GitHub Copilot and Cursor. It uses only portable frontmatter and relative file paths.
2. **The tool doing the analysis and the tools receiving files are separate choices.** "Targets" are the tools you generate files for. The "engine" is whichever AI tool the user has installed to do the analysis.
3. **Shared core plus per-tool adapters.** Every project gets `AGENTS.md`, which all four tools read. Each selected target adds only its own files, as described in `references/targets/<tool>.md`. Path rules and subagents are defined once and written in each target's format.

### Where the launcher installs the skill

| Engine | Skill folder | Start command |
|---|---|---|
| Claude Code | `~/.claude/skills/` | `claude "/ai-enable-project ..."` |
| Codex CLI | `~/.agents/skills/` | `codex "$ai-enable-project ..."` |
| Copilot CLI | `~/.agents/skills/` | `copilot -i "/ai-enable-project ..."` |
| Grok Build CLI (Cursor) | `~/.agents/skills/` | `grok`, then the user pastes the printed prompt (no starting-prompt option is documented) |
| IDE chat | both folders | Prints the prompt to paste |

`~/.agents/skills/` is read by Codex, Copilot and Cursor. The launcher re-copies the skill on every run, so users always have the version they just downloaded.

## Adding another AI tool (for example Windsurf or Gemini CLI)

1. Add `references/targets/<tool>.md` following the structure of the existing guides: files to generate, formats, and "Verify it loaded".
2. Add the tool to the Options and Phase 3 tables in `SKILL.md`, and to the format checks in `quality-checklist.md`.
3. Add it to `TARGETS` (and to `ENGINES` if it has a CLI) in `cli/ai-enable.mjs`, then update the unit tests and the README.

## Test

```powershell
npm test                                                 # launcher unit tests
node cli/ai-enable.mjs --help
npx -y @anthropic-ai/claude-code plugin validate .       # Claude plugin manifests
npx -y skills add . --list                               # skill is discoverable by the skills CLI
```

Then run it end to end on two or three real projects (for example a WordPress plugin, a Node or Laravel app, and a small library), using a different engine and set of targets each time:

```powershell
cd "C:\path\to\test-project"
node "E:\Laragon\www\Custom AI Agent Development\Project AI Enablement Agent\cli\ai-enable.mjs"
```

Check the generated files against `references/quality-checklist.md`, and run each target guide's "Verify it loaded" steps.

## Publish

The project is hosted as a **public repository on a personal account**: `github.com/waleeedahmeed/ai-enablement-hub`. Anyone can run it without signing in, so don't add company code, internal URLs or secrets.

First publish, run from this folder:

```powershell
git init -b main
git add -A
git commit -m "Initial commit: AI Enablement Hub 2.0.0"
gh repo create ai-enablement-hub --public --source . --remote origin --push --description "Make any project AI-enabled for Claude Code, Codex, GitHub Copilot and Cursor"
```

Then share the README link with colleagues.

`npx github:OWNER/REPO` installs straight from the repository, so no npm registry is needed.

### Moving it to a company organization later

On GitHub, open the repository's **Settings > General > Danger Zone > Transfer ownership** and choose the organization. Alternatively, an organization owner can fork it. After a transfer:

1. GitHub redirects the old URL, so existing commands keep working for a while. Still, replace `waleeedahmeed/ai-enablement-hub` with `<org>/ai-enablement-hub` in every file and push.
2. Update this folder's remote: `git remote set-url origin https://github.com/<org>/ai-enablement-hub.git`
3. To make it private, change visibility in **Settings**. Colleagues then need read access and must sign in once with `gh auth login`.
4. For automatic installation on every company machine, see "Company-wide rollout" below.

### Company-wide rollout (optional, needs a Claude Teams/Enterprise admin)

Managed settings can register the Claude plugin on every machine:

```json
{
  "extraKnownMarketplaces": {
    "ai-enablement-hub": { "source": { "source": "github", "repo": "waleeedahmeed/ai-enablement-hub" }, "autoUpdate": true }
  },
  "enabledPlugins": { "ai-enablement@ai-enablement-hub": true }
}
```

## Release an update

1. Edit the skill or the launcher.
2. Increase `version` in `package.json`, in `metadata.version` in `SKILL.md`, and in `.claude-plugin/plugin.json`, keeping all three equal.
3. Run the tests, commit and push. Optionally tag the release: `git tag v2.1.0; git push --tags`.

Launcher users get the new version on their next run. `npx skills` users run `npx skills update`. Claude plugin users run `claude plugin update ai-enablement@ai-enablement-hub`.

To pin a version, colleagues can run `npx github:waleeedahmeed/ai-enablement-hub#v2.1.0`.

## Keeping the tool formats current

AI tool file formats change often. For example, Copilot is retiring prompt files, and Cursor's documentation moved to Grok Build. Review the target guides every quarter against the sources listed at the top of each file:

- Claude Code: https://code.claude.com/docs
- Codex: https://developers.openai.com/codex
- GitHub Copilot: https://docs.github.com/en/copilot/reference/customization-cheat-sheet
- Cursor / Grok Build: https://docs.grok.com/build
