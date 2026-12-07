import assert from 'node:assert/strict';
import { test } from 'node:test';
import { buildPrompt, engineArgs, isRealCommandPath, parseArgs, parseOnly, parseSelection, parseTargets, quoteWinArg } from '../cli/ai-enable.mjs';

test('auto-approve adds each engine\'s permission flags before the prompt; "ask" adds none', () => {
  const p = '/ai-enable-project targets=codex mode=create';
  assert.deepEqual(engineArgs('claude', p, true), ['--permission-mode', 'acceptEdits', p]);
  assert.deepEqual(engineArgs('codex', '$x', true), ['--approve-for-me', '$x']);
  const copilot = engineArgs('copilot', p, true);
  assert.equal(copilot[0], '--allow-all-tools');
  assert.ok(copilot.includes('--deny-tool=shell(git push)') && copilot.includes('--deny-tool=write(.env)'));
  assert.deepEqual(copilot.slice(-2), ['-i', p]);
  assert.ok(!copilot.includes('--allow-all-paths'));
  assert.deepEqual(engineArgs('copilot', p, false), ['-i', p]);
  assert.deepEqual(parseArgs(['--approve', 'AUTO']), { approve: 'auto' });
  assert.throws(() => parseArgs(['--approve', 'yolo']), /Invalid --approve/);
});

test('Windows quoting wraps arguments with spaces or cmd metacharacters', () => {
  assert.equal(quoteWinArg('--allow-all-tools'), '--allow-all-tools');
  assert.equal(quoteWinArg('--deny-tool=shell(git push)'), '"--deny-tool=shell(git push)"');
  assert.equal(quoteWinArg('--deny-tool=shell(rm)'), '"--deny-tool=shell(rm)"');
});

test('VS Code copilot-shim is not treated as an installed Copilot CLI', () => {
  assert.equal(isRealCommandPath('C:\\Users\\me\\AppData\\Local\\Programs\\Microsoft VS Code\\bin\\copilot-shim\\copilot.exe'), false);
  assert.equal(isRealCommandPath('C:\\Users\\me\\AppData\\Local\\Microsoft\\WinGet\\Links\\copilot.exe'), true);
});

test('menu selection: multi-select, "all" option, and invalid input', () => {
  assert.deepEqual(parseSelection('3,1', 5, { multi: true, allIndex: 5 }), [0, 2]);
  assert.deepEqual(parseSelection('1 1 2', 5, { multi: true, allIndex: 5 }), [0, 1]);
  assert.deepEqual(parseSelection('5', 5, { multi: true, allIndex: 5 }), [0, 1, 2, 3]);
  assert.equal(parseSelection('6', 5, { multi: true, allIndex: 5 }), null);
  assert.equal(parseSelection('abc', 5, { multi: true }), null);
  assert.equal(parseSelection('1,2', 3, { multi: false }), null);
  assert.deepEqual(parseSelection('2', 3), [1]);
});

test('--targets accepts lists and "all", keeps canonical order, rejects unknown tools', () => {
  assert.deepEqual(parseTargets('cursor, Claude'), ['claude', 'cursor']);
  assert.deepEqual(parseTargets('all'), ['claude', 'codex', 'copilot', 'cursor']);
  assert.throws(() => parseTargets('claude,windsurf'), /Invalid --targets/);
});

test('--only accepts doc ids (with or without .md) and rejects unknown docs', () => {
  assert.deepEqual(parseOnly('api.md, data-model'), ['data-model', 'api']);
  assert.throws(() => parseOnly('api,roadmap'), /Invalid --only/);
});

test('argument parsing validates values and keeps "create" as an alias of setup', () => {
  assert.deepEqual(parseArgs(['--targets', 'codex', '--engine', 'copilot', '--mode', 'audit-docs', '--yes']),
    { targets: ['codex'], engine: 'copilot', mode: 'audit-docs', yes: true });
  assert.equal(parseArgs(['--mode', 'create']).mode, 'setup');
  assert.throws(() => parseArgs(['--engine', 'vim']), /Invalid --engine/);
  assert.throws(() => parseArgs(['--mode', 'deploy']), /Invalid --mode/);
  assert.throws(() => parseArgs(['--mode']), /Missing value/);
  assert.throws(() => parseArgs(['--bogus']), /Unknown option/);
});

test('prompt picks the right skill, invocation syntax and options per mode', () => {
  assert.equal(buildPrompt('codex', 'setup', { targets: ['claude', 'codex'] }), '$ai-enable-project targets=claude,codex mode=create');
  assert.equal(buildPrompt('copilot', 'update', { targets: ['copilot'] }), '/ai-enable-project targets=copilot mode=update');
  assert.equal(buildPrompt('claude', 'onboard', { targets: ['claude'] }), '/onboard-project mode=create');
  assert.equal(buildPrompt('codex', 'update-docs', { only: ['api'] }), '$onboard-project mode=update only=api');
  assert.equal(buildPrompt('ide', 'audit-docs'), '/onboard-project mode=audit');
});
