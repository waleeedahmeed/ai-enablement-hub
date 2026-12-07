#!/usr/bin/env node
// Interactive launcher for the ai-enable-project Agent Skill.
// Usage: npx github:waleeedahmeed/ai-enablement-hub [options]   (run inside the project folder)

import { spawnSync } from 'node:child_process';
import { cpSync, existsSync, mkdirSync, readFileSync, realpathSync, rmSync, statSync } from 'node:fs';
import { homedir } from 'node:os';
import { dirname, join, resolve } from 'node:path';
import { createInterface } from 'node:readline/promises';
import { fileURLToPath } from 'node:url';

const SKILL_NAME = 'ai-enable-project';
const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const SKILL_SRC = join(ROOT, 'skills', SKILL_NAME);
const VERSION = JSON.parse(readFileSync(join(ROOT, 'package.json'), 'utf8')).version;
const IS_WIN = process.platform === 'win32';

export const TARGETS = [
  { id: 'claude', label: 'Claude Code' },
  { id: 'codex', label: 'OpenAI Codex' },
  { id: 'copilot', label: 'GitHub Copilot' },
  { id: 'cursor', label: 'Cursor' },
];

export const MODES = [
  { id: 'create', label: 'Create - first-time setup' },
  { id: 'update', label: 'Update - refresh existing AI files, keep my edits' },
  { id: 'audit', label: 'Audit - quality report only, change nothing' },
];

// Tools that can run the analysis (the "engine"). Independent of the output targets.
export const ENGINES = {
  claude: {
    label: 'Claude Code',
    commands: ['claude'],
    skillDirs: [join(homedir(), '.claude', 'skills')],
    invoke: `/${SKILL_NAME}`,
    args: (prompt) => [prompt],
    install: 'irm https://claude.ai/install.ps1 | iex   (macOS/Linux: curl -fsSL https://claude.ai/install.sh | bash)',
  },
  codex: {
    label: 'OpenAI Codex CLI',
    commands: ['codex'],
    skillDirs: [join(homedir(), '.agents', 'skills')],
    invoke: `$${SKILL_NAME}`,
    args: (prompt) => [prompt],
    install: 'npm install -g @openai/codex',
  },
  copilot: {
    label: 'GitHub Copilot CLI',
    commands: ['copilot'],
    skillDirs: [join(homedir(), '.agents', 'skills')],
    invoke: `/${SKILL_NAME}`,
    args: (prompt) => ['-i', prompt],
    install: 'winget install GitHub.Copilot   (or: npm install -g @github/copilot)',
  },
  grok: {
    label: 'Cursor / Grok Build CLI (grok)',
    commands: ['grok'],
    skillDirs: [join(homedir(), '.agents', 'skills')],
    invoke: `/${SKILL_NAME}`,
    args: () => [],
    pastePrompt: true,
    install: 'irm https://x.ai/cli/unified/install.ps1 | iex',
  },
  cursor: {
    label: 'Cursor Agent CLI (cursor-agent, legacy)',
    commands: ['cursor-agent'],
    skillDirs: [join(homedir(), '.agents', 'skills')],
    invoke: `/${SKILL_NAME}`,
    args: (prompt) => [prompt],
    install: 'Use the grok CLI or the Cursor editor instead',
  },
};

const IDE_ENGINE = 'ide';

const HELP = `ai-enable ${VERSION} - make this project AI-enabled for Claude Code, Codex, GitHub Copilot and Cursor

Run inside your project folder:
  npx github:waleeedahmeed/ai-enablement-hub

Options (all optional; you are asked for anything missing):
  --targets <list>   Tools to generate files for: claude,codex,copilot,cursor or all
  --engine <id>      Tool that performs the analysis: claude, codex, copilot, grok, cursor, or ide
                     (ide = install the skill and print a prompt to paste into VS Code/Cursor chat)
  --mode <mode>      create (default), update, or audit
  --project <path>   Project folder (default: current folder)
  --yes              Don't stop for the uncommitted-changes warning
  --install-only     Install/refresh the skill for all tools, then exit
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
      case '--project': opts.project = next(); break;
      case '--yes': case '-y': opts.yes = true; break;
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

function parseEngine(value) {
  const v = value.toLowerCase();
  if (v !== IDE_ENGINE && !ENGINES[v]) throw new Error(`Invalid --engine "${value}". Use: ${Object.keys(ENGINES).join(', ')}, ${IDE_ENGINE}`);
  return v;
}

function parseMode(value) {
  const v = value.toLowerCase();
  if (!MODES.some((m) => m.id === v)) throw new Error(`Invalid --mode "${value}". Use: create, update, audit`);
  return v;
}

// Parses menu input such as "1,3" or "5" (all) into option indexes.
export function parseSelection(input, count, { multi, allIndex } = {}) {
  const parts = input.split(/[\s,]+/).filter(Boolean).map(Number);
  if (!parts.length || parts.some((n) => !Number.isInteger(n) || n < 1 || n > count)) return null;
  if (!multi && parts.length !== 1) return null;
  if (allIndex && parts.includes(allIndex)) return [...Array(allIndex - 1).keys()];
  return [...new Set(parts.map((n) => n - 1))].sort((a, b) => a - b);
}

export function buildPrompt(engineId, targets, mode) {
  const invoke = engineId === IDE_ENGINE ? `/${SKILL_NAME}` : ENGINES[engineId].invoke;
  return `${invoke} targets=${targets.join(',')} mode=${mode}`;
}

function findCommand(names) {
  for (const name of names) {
    const r = spawnSync(IS_WIN ? 'where' : 'which', [name], { encoding: 'utf8' });
    if (r.status === 0 && r.stdout.trim()) return name;
  }
  return null;
}

function installSkill(dirs) {
  const installed = [];
  for (const dir of new Set(dirs)) {
    const dest = join(dir, SKILL_NAME);
    mkdirSync(dir, { recursive: true });
    rmSync(dest, { recursive: true, force: true });
    cpSync(SKILL_SRC, dest, { recursive: true });
    installed.push(dest);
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
  if (!existsSync(join(SKILL_SRC, 'SKILL.md'))) throw new Error(`Skill files not found at ${SKILL_SRC}`);

  if (opts.installOnly) {
    const dirs = Object.values(ENGINES).flatMap((e) => e.skillDirs);
    installSkill(dirs).forEach((p) => console.log(`Installed: ${p}`));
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

    const targets = opts.targets ?? (rl
      ? (await ask(rl, 'Which AI tools should this project be AI-enabled for?', TARGETS.map((t) => t.label), { multi: true, allLabel: 'All of the above' })).map((i) => TARGETS[i].id)
      : need('--targets'));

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

    const mode = opts.mode ?? (rl
      ? MODES[(await ask(rl, 'What do you want to do?', MODES.map((m) => m.label), { defaultIndex: 0 }))[0]].id
      : 'create');

    const git = gitState(project);
    if (mode !== 'audit') {
      if (git === 'dirty' && !opts.yes) {
        console.log('\nWarning: this git repository has uncommitted changes. Commit first so the new AI files are easy to review and undo.');
        if (!rl || !/^y(es)?$/i.test((await rl.question('Continue anyway? (y/N): ')).trim())) return;
      } else if (git === 'none') {
        console.log('\nNote: this folder is not a git repository. Consider making a backup copy first.');
      }
    }

    const skillDirs = engine === IDE_ENGINE
      ? [...ENGINES.claude.skillDirs, ...ENGINES.codex.skillDirs]
      : ENGINES[engine].skillDirs;
    installSkill(skillDirs).forEach((p) => console.log(`Skill ready: ${p}`));

    const prompt = buildPrompt(engine, targets, mode);
    const targetNames = targets.map((t) => TARGETS.find((x) => x.id === t).label).join(', ');

    if (engine === IDE_ENGINE) {
      console.log(`\nOpen this project in your IDE, start a new agent-mode chat, and paste:\n\n  ${prompt}\n`);
      console.log('If the chat does not recognize the command, paste this instead:');
      console.log(`  Use the ${SKILL_NAME} skill to AI-enable this project. targets=${targets.join(',')} mode=${mode}\n`);
      return;
    }

    rl?.close();
    console.log(`\nStarting ${ENGINES[engine].label} to ${mode} AI files for: ${targetNames}`);
    if (ENGINES[engine].pastePrompt) {
      console.log(`When it opens, type or paste:\n\n  ${prompt}\n`);
    }
    console.log('Answer its questions, review the plan, and approve it.\n');
    const args = ENGINES[engine].args(prompt);
    // Windows CLIs are often .cmd shims, which need a shell; prompts never contain quotes or shell metacharacters.
    const result = IS_WIN
      ? spawnSync([command, ...args.map((a) => (/\s/.test(a) ? `"${a}"` : a))].join(' '), { cwd: project, stdio: 'inherit', shell: true })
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
