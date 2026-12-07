#!/usr/bin/env node
// Interactive launcher for the ai-enable-project (step 1) and onboard-project (step 2) Agent Skills.
// Usage: npx github:waleeedahmeed/ai-enablement-hub [options]   (run inside the project folder)

import { spawnSync } from 'node:child_process';
import { cpSync, existsSync, mkdirSync, readFileSync, realpathSync, rmSync, statSync } from 'node:fs';
import { homedir } from 'node:os';
import { dirname, join, resolve } from 'node:path';
import { createInterface } from 'node:readline/promises';
import { fileURLToPath } from 'node:url';

const SETUP_SKILL = 'ai-enable-project';
const ONBOARD_SKILL = 'onboard-project';
const SKILL_NAMES = [SETUP_SKILL, ONBOARD_SKILL];
const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const SKILLS_ROOT = join(ROOT, 'skills');
const VERSION = JSON.parse(readFileSync(join(ROOT, 'package.json'), 'utf8')).version;
const IS_WIN = process.platform === 'win32';

export const TARGETS = [
  { id: 'claude', label: 'Claude Code' },
  { id: 'codex', label: 'OpenAI Codex' },
  { id: 'copilot', label: 'GitHub Copilot' },
  { id: 'cursor', label: 'Cursor' },
];

export const MODES = [
  { id: 'setup', skill: SETUP_SKILL, skillMode: 'create', label: 'Step 1 - AI tool setup: AGENTS.md + files for the AI tools you choose' },
  { id: 'onboard', skill: ONBOARD_SKILL, skillMode: 'create', label: 'Step 2 - Project onboarding: knowledge base in docs/context/' },
  { id: 'update', skill: SETUP_SKILL, skillMode: 'update', label: 'Update step 1 files (keeps your edits)' },
  { id: 'update-docs', skill: ONBOARD_SKILL, skillMode: 'update', label: 'Update step 2 docs (refreshes stale documents)' },
  { id: 'audit', skill: SETUP_SKILL, skillMode: 'audit', label: 'Audit step 1 files (report only, changes nothing)' },
  { id: 'audit-docs', skill: ONBOARD_SKILL, skillMode: 'audit', label: 'Audit step 2 docs (report only, changes nothing)' },
];

export const DOC_IDS = ['codebase-map', 'architecture', 'data-model', 'api', 'features', 'conventions', 'development', 'security', 'integrations', 'glossary', 'overview', 'known-issues', 'decisions'];

const MODE_ALIASES = { create: 'setup' };

// Tools that can run the analysis (the "engine"). Independent of the output targets.
// autoApprove: flags that let the tool edit files and run commands inside the project without asking each time,
// while still blocking destructive commands, secret files and access outside the project.
export const ENGINES = {
  claude: {
    label: 'Claude Code',
    commands: ['claude'],
    skillDirs: [join(homedir(), '.claude', 'skills')],
    prefix: '/',
    args: (prompt) => [prompt],
    autoApprove: ['--permission-mode', 'acceptEdits'],
    install: 'irm https://claude.ai/install.ps1 | iex   (macOS/Linux: curl -fsSL https://claude.ai/install.sh | bash)',
  },
  codex: {
    label: 'OpenAI Codex CLI',
    commands: ['codex'],
    skillDirs: [join(homedir(), '.agents', 'skills')],
    prefix: '$',
    args: (prompt) => [prompt],
    autoApprove: ['--approve-for-me'],
    install: 'npm install -g @openai/codex',
  },
  copilot: {
    label: 'GitHub Copilot CLI',
    commands: ['copilot'],
    skillDirs: [join(homedir(), '.agents', 'skills')],
    prefix: '/',
    args: (prompt) => ['-i', prompt],
    // File access stays limited to the project folder (path verification remains on).
    autoApprove: [
      '--allow-all-tools',
      '--deny-tool=shell(rm)', '--deny-tool=shell(Remove-Item)', '--deny-tool=shell(del)', '--deny-tool=shell(rmdir)',
      '--deny-tool=shell(git push)', '--deny-tool=shell(git reset)', '--deny-tool=shell(git clean)',
      '--deny-tool=write(.env)', '--deny-tool=write(**/.env)',
    ],
    install: 'winget install GitHub.Copilot   (or: npm install -g @github/copilot)',
  },
  grok: {
    label: 'Cursor / Grok Build CLI (grok)',
    commands: ['grok'],
    skillDirs: [join(homedir(), '.agents', 'skills')],
    prefix: '/',
    args: () => [],
    pastePrompt: true,
    install: 'irm https://x.ai/cli/unified/install.ps1 | iex',
  },
  cursor: {
    label: 'Cursor Agent CLI (cursor-agent, legacy)',
    commands: ['cursor-agent'],
    skillDirs: [join(homedir(), '.agents', 'skills')],
    prefix: '/',
    args: (prompt) => [prompt],
    install: 'Use the grok CLI or the Cursor editor instead',
  },
};

export function engineArgs(engineId, prompt, autoApprove) {
  const engine = ENGINES[engineId];
  return [...(autoApprove && engine.autoApprove ? engine.autoApprove : []), ...engine.args(prompt)];
}

// Quote an argument for cmd.exe when it contains spaces or shell metacharacters.
export function quoteWinArg(arg) {
  return /[\s()&|<>^"]/.test(arg) ? `"${arg.replace(/"/g, '\\"')}"` : arg;
}

const IDE_ENGINE = 'ide';

const HELP = `ai-enable ${VERSION} - make this project AI-enabled for Claude Code, Codex, GitHub Copilot and Cursor

Run inside your project folder:
  npx github:waleeedahmeed/ai-enablement-hub

Options (all optional; you are asked for anything missing):
  --mode <mode>      setup    Step 1: AGENTS.md + files for the chosen AI tools (default)
                     onboard  Step 2: project knowledge base in docs/context/
                     update | update-docs   refresh step 1 files | step 2 docs
                     audit  | audit-docs    report only, change nothing
  --targets <list>   Step 1 tools: claude,codex,copilot,cursor or all
  --only <list>      Step 2 docs to (re)build, e.g. api,data-model (default: all that apply)
  --engine <id>      Tool that does the work: claude, codex, copilot, grok, cursor, or ide
                     (ide = install the skills and print a prompt to paste into VS Code/Cursor chat)
  --project <path>   Project folder (default: current folder)
  --yes              Don't stop for the uncommitted-changes warning
  --approve <mode>   auto: the AI tool runs reads, edits and safe commands in this project without asking
                     ask:  the AI tool asks before every action (tool default)
  --install-only     Install/refresh both skills for all tools, then exit
  --help, --version
`;

export function parseArgs(argv) {
  const opts = {};
  for (let i = 0; i < argv.length; i++) {
    const arg = argv[i];
    const next = () => {
      const value = argv[++i];
      if (!value || value.startsWith('--')) throw new Error(`Missing value for ${arg}`);
      return value;
    };
    switch (arg) {
      case '--targets': opts.targets = parseTargets(next()); break;
      case '--engine': opts.engine = parseEngine(next()); break;
      case '--mode': opts.mode = parseMode(next()); break;
      case '--only': opts.only = parseOnly(next()); break;
      case '--project': opts.project = next(); break;
      case '--yes': case '-y': opts.yes = true; break;
      case '--approve': {
        const v = next().toLowerCase();
        if (!['auto', 'ask'].includes(v)) throw new Error(`Invalid --approve "${v}". Use: auto, ask`);
        opts.approve = v;
        break;
      }
      case '--install-only': opts.installOnly = true; break;
      case '--help': case '-h': opts.help = true; break;
      case '--version': case '-v': opts.version = true; break;
      default: throw new Error(`Unknown option: ${arg}`);
    }
  }
  return opts;
}

export function parseTargets(value) {
  const ids = TARGETS.map((t) => t.id);
  const parts = value.toLowerCase().split(',').map((s) => s.trim()).filter(Boolean);
  if (parts.includes('all')) return ids;
  const bad = parts.filter((p) => !ids.includes(p));
  if (bad.length || !parts.length) throw new Error(`Invalid --targets "${value}". Use: ${ids.join(', ')} or all`);
  return ids.filter((id) => parts.includes(id));
}

export function parseOnly(value) {
  const parts = value.toLowerCase().split(',').map((s) => s.trim().replace(/\.md$/, '')).filter(Boolean);
  const bad = parts.filter((p) => !DOC_IDS.includes(p));
  if (bad.length || !parts.length) throw new Error(`Invalid --only "${value}". Use: ${DOC_IDS.join(', ')}`);
  return DOC_IDS.filter((id) => parts.includes(id));
}

function parseEngine(value) {
  const v = value.toLowerCase();
  if (v !== IDE_ENGINE && !ENGINES[v]) throw new Error(`Invalid --engine "${value}". Use: ${Object.keys(ENGINES).join(', ')}, ${IDE_ENGINE}`);
  return v;
}

function parseMode(value) {
  const v = MODE_ALIASES[value.toLowerCase()] ?? value.toLowerCase();
  if (!MODES.some((m) => m.id === v)) throw new Error(`Invalid --mode "${value}". Use: ${MODES.map((m) => m.id).join(', ')}`);
  return v;
}

export function modeInfo(modeId) {
  return MODES.find((m) => m.id === modeId);
}

// Parses menu input such as "1,3" or "5" (all) into option indexes.
export function parseSelection(input, count, { multi, allIndex } = {}) {
  const parts = input.split(/[\s,]+/).filter(Boolean).map(Number);
  if (!parts.length || parts.some((n) => !Number.isInteger(n) || n < 1 || n > count)) return null;
  if (!multi && parts.length !== 1) return null;
  if (allIndex && parts.includes(allIndex)) return [...Array(allIndex - 1).keys()];
  return [...new Set(parts.map((n) => n - 1))].sort((a, b) => a - b);
}

export function buildPrompt(engineId, modeId, { targets = [], only = [] } = {}) {
  const { skill, skillMode } = modeInfo(modeId);
  const prefix = engineId === IDE_ENGINE ? '/' : ENGINES[engineId].prefix;
  const parts = [`${prefix}${skill}`];
  if (skill === SETUP_SKILL) parts.push(`targets=${targets.join(',')}`);
  parts.push(`mode=${skillMode}`);
  if (skill === ONBOARD_SKILL && only.length) parts.push(`only=${only.join(',')}`);
  return parts.join(' ');
}

// VS Code ships a "copilot-shim" that only offers to install the real Copilot CLI and can hang; don't treat it as installed.
export function isRealCommandPath(path) {
  return !/[\\/]copilot-shim[\\/]/i.test(path);
}

function findCommand(names) {
  for (const name of names) {
    const r = spawnSync(IS_WIN ? 'where' : 'which', [name], { encoding: 'utf8' });
    if (r.status !== 0) continue;
    if (r.stdout.split(/\r?\n/).map((s) => s.trim()).filter(Boolean).some(isRealCommandPath)) return name;
  }
  return null;
}

function installSkills(dirs) {
  const installed = [];
  for (const dir of new Set(dirs)) {
    mkdirSync(dir, { recursive: true });
    for (const name of SKILL_NAMES) {
      const dest = join(dir, name);
      rmSync(dest, { recursive: true, force: true });
      cpSync(join(SKILLS_ROOT, name), dest, { recursive: true });
      installed.push(dest);
    }
  }
  return installed;
}

function gitState(cwd) {
  const inside = spawnSync('git', ['rev-parse', '--is-inside-work-tree'], { cwd, encoding: 'utf8' });
  if (inside.status !== 0) return 'none';
  const status = spawnSync('git', ['status', '--porcelain'], { cwd, encoding: 'utf8' });
  return status.stdout.trim() ? 'dirty' : 'clean';
}

async function ask(rl, title, options, { multi = false, allLabel, defaultIndex } = {}) {
  console.log(`\n${title}`);
  options.forEach((o, i) => console.log(`  ${i + 1}) ${o}`));
  const allIndex = allLabel ? options.length + 1 : undefined;
  if (allLabel) console.log(`  ${allIndex}) ${allLabel}`);
  const count = options.length + (allLabel ? 1 : 0);
  const hint = multi ? 'Enter numbers separated by commas' : 'Enter a number';
  const def = defaultIndex !== undefined ? ` [default ${defaultIndex + 1}]` : '';
  for (;;) {
    const answer = (await rl.question(`${hint}${def}: `)).trim();
    if (!answer && defaultIndex !== undefined) return [defaultIndex];
    const picked = parseSelection(answer, count, { multi, allIndex });
    if (picked) return picked;
    console.log('  Invalid choice, try again.');
  }
}

async function main() {
  const opts = parseArgs(process.argv.slice(2));
  if (opts.help) return void console.log(HELP);
  if (opts.version) return void console.log(VERSION);
  if (SKILL_NAMES.some((n) => !existsSync(join(SKILLS_ROOT, n, 'SKILL.md')))) throw new Error(`Skill files not found in ${SKILLS_ROOT}`);

  if (opts.installOnly) {
    const dirs = Object.values(ENGINES).flatMap((e) => e.skillDirs);
    installSkills(dirs).forEach((p) => console.log(`Installed: ${p}`));
    return;
  }

  const project = resolve(opts.project ?? process.cwd());
  if (!existsSync(project) || !statSync(project).isDirectory()) throw new Error(`Project folder not found: ${project}`);

  const interactive = process.stdin.isTTY;
  const rl = interactive ? createInterface({ input: process.stdin, output: process.stdout }) : null;
  const need = (what) => { throw new Error(`${what} is required when not running in an interactive terminal. See --help.`); };

  try {
    console.log(`\nAI Enablement ${VERSION}`);
    console.log(`Project: ${project}`);

    const mode = opts.mode ?? (rl
      ? MODES[(await ask(rl, 'What do you want to do?', MODES.map((m) => m.label), { defaultIndex: 0 }))[0]].id
      : 'setup');
    const { skill } = modeInfo(mode);

    let targets = [];
    if (skill === SETUP_SKILL) {
      targets = opts.targets ?? (rl
        ? (await ask(rl, 'Which AI tools should this project be AI-enabled for?', TARGETS.map((t) => t.label), { multi: true, allLabel: 'All of the above' })).map((i) => TARGETS[i].id)
        : need('--targets'));
    }

    const available = Object.entries(ENGINES)
      .map(([id, e]) => ({ id, label: e.label, command: findCommand(e.commands) }))
      .filter((e) => e.command);

    let engine = opts.engine;
    if (!engine) {
      if (!rl) need('--engine');
      const choices = [
        ...available.map((e) => `${e.label}  (installed: ${e.command})`),
        'My IDE chat - VS Code Copilot Chat, Cursor editor, etc. (prints a prompt to paste)',
      ];
      const preferred = available.findIndex((e) => targets.includes(e.id === 'grok' ? 'cursor' : e.id));
      if (!available.length) {
        console.log('\nNo AI coding CLI was found on this machine. Install one of these, or use your IDE chat:');
        Object.entries(ENGINES).filter(([id]) => id !== 'cursor').forEach(([, e]) => console.log(`  - ${e.label}: ${e.install}`));
      }
      const [i] = await ask(rl, 'Which AI tool should analyze the project and write the files?', choices, { defaultIndex: preferred >= 0 ? preferred : 0 });
      engine = i < available.length ? available[i].id : IDE_ENGINE;
    }

    const command = engine === IDE_ENGINE ? null : (available.find((e) => e.id === engine)?.command ?? findCommand(ENGINES[engine].commands));
    if (engine !== IDE_ENGINE && !command) throw new Error(`${ENGINES[engine].label} is not installed. Install: ${ENGINES[engine].install}`);

    const git = gitState(project);
    if (!mode.startsWith('audit')) {
      if (git === 'dirty' && !opts.yes) {
        console.log('\nWarning: this git repository has uncommitted changes. Commit first so the new files are easy to review and undo.');
        if (!rl || !/^y(es)?$/i.test((await rl.question('Continue anyway? (y/N): ')).trim())) return;
      } else if (git === 'none') {
        console.log('\nNote: this folder is not a git repository. Consider making a backup copy first.');
      }
    }

    const skillDirs = engine === IDE_ENGINE
      ? [...ENGINES.claude.skillDirs, ...ENGINES.codex.skillDirs]
      : ENGINES[engine].skillDirs;
    installSkills(skillDirs).forEach((p) => console.log(`Skill ready: ${p}`));

    const prompt = buildPrompt(engine, mode, { targets, only: opts.only ?? [] });
    const what = skill === SETUP_SKILL
      ? `AI tool files for: ${targets.map((t) => TARGETS.find((x) => x.id === t).label).join(', ')}`
      : 'the project knowledge base in docs/context/';

    if (engine === IDE_ENGINE) {
      console.log(`\nOpen this project in your IDE, start a new agent-mode chat, and paste:\n\n  ${prompt}\n`);
      console.log('If the chat does not recognize the command, paste this instead:');
      console.log(`  Use the ${skill} skill on this project. ${prompt.split(' ').slice(1).join(' ')}\n`);
      return;
    }

    let autoApprove = false;
    if (engine !== IDE_ENGINE && ENGINES[engine].autoApprove && !mode.startsWith('audit')) {
      if (opts.approve) {
        autoApprove = opts.approve === 'auto';
      } else if (rl) {
        const [a] = await ask(rl, 'How should the AI tool ask for permission while it works?', [
          'Auto-approve - reads, file edits and safe commands inside this project run without asking (recommended)',
          'Ask before every action (tool default)',
        ], { defaultIndex: 0 });
        autoApprove = a === 0;
      }
    }

    rl?.close();
    console.log(`\nStarting ${ENGINES[engine].label} (${mode}) for ${what}`);
    if (ENGINES[engine].pastePrompt) {
      console.log(`When it opens, type or paste:\n\n  ${prompt}\n`);
      console.log('Tip: when it asks for permission, choose the "allow for this session" option to avoid repeated prompts.');
    }
    if (autoApprove) console.log('Auto-approve is on: actions inside this project run without asking. Deleting files, git push/reset and .env edits stay blocked.');
    console.log('You will still be asked the interview questions and to approve the plan before any file is written.\n');
    const args = engineArgs(engine, prompt, autoApprove);
    // Windows CLIs are often .cmd shims, which need a shell; arguments are quoted for cmd.exe.
    const result = IS_WIN
      ? spawnSync([command, ...args.map(quoteWinArg)].join(' '), { cwd: project, stdio: 'inherit', shell: true })
      : spawnSync(command, args, { cwd: project, stdio: 'inherit' });
    process.exitCode = result.status ?? 1;
  } finally {
    rl?.close();
  }
}

function isMainModule() {
  try {
    return Boolean(process.argv[1]) && realpathSync(process.argv[1]) === realpathSync(fileURLToPath(import.meta.url));
  } catch {
    return false;
  }
}

if (isMainModule()) {
  main().catch((err) => {
    console.error(`\nError: ${err.message}`);
    process.exitCode = 1;
  });
}
