import assert from 'node:assert/strict';
import { test } from 'node:test';
import { buildPrompt, parseArgs, parseSelection, parseTargets } from '../cli/ai-enable.mjs';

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

test('argument parsing validates engine and mode values', () => {
  assert.deepEqual(parseArgs(['--targets', 'codex', '--engine', 'copilot', '--mode', 'audit', '--yes']),
    { targets: ['codex'], engine: 'copilot', mode: 'audit', yes: true });
  assert.throws(() => parseArgs(['--engine', 'vim']), /Invalid --engine/);
  assert.throws(() => parseArgs(['--mode']), /Missing value/);
  assert.throws(() => parseArgs(['--bogus']), /Unknown option/);
});

test('prompt uses each engine\'s skill invocation syntax', () => {
  assert.equal(buildPrompt('codex', ['claude', 'codex'], 'create'), '$ai-enable-project targets=claude,codex mode=create');
  assert.equal(buildPrompt('copilot', ['copilot'], 'update'), '/ai-enable-project targets=copilot mode=update');
  assert.equal(buildPrompt('ide', ['cursor'], 'audit'), '/ai-enable-project targets=cursor mode=audit');
});
