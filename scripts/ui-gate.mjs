#!/usr/bin/env node
/**
 * A Stop hook for coding agents: an agent that changed a screen may not finish until it has looked at it. It reads
 * what changed (uncommitted files and commits not yet pushed) and, when a screen is among them:
 *
 * - refuses lines that leave Guadua: another UI library, a bare native control, `window.confirm`, `tabular-nums`;
 * - asks for pictures newer than the change (`npx guadua-shots`), without a measured problem.
 *
 * Claude Code runs it from `.claude/settings.json` (see the guadua skill, «Look before done»). It answers in the
 * hook protocol: nothing to let the agent stop, or `{"decision":"block","reason":…}` to send it back to work. A
 * second stop in a row is let through (`stop_hook_active`), so an agent never loops; the reason already said what
 * is missing. It reads files and Git only, never the network.
 */
import { execFileSync } from 'node:child_process';
import { existsSync, readFileSync, statSync } from 'node:fs';
import { join } from 'node:path';

const root = process.cwd();
const input = readInput();
if (input.stop_hook_active === true || process.env.GUADUA_UI_GATE === 'off') {
  process.exit(0);
}

const UI = /\.(tsx|jsx|css)$|(^|\/)messages\/[^/]+\.json$/u;
const NOT_UI = /(\.gen\.|\.test\.|\.spec\.|\.examples\.|(^|\/)(tests?|e2e|node_modules|dist)\/)/u;
/** @type {[RegExp, string][]} */
const LEAVES_GUADUA = [
  [
    /from ['"](@arbol-ai\/ui|@radix-ui\/|@headlessui\/|@mui\/|antd|react-bootstrap|@chakra-ui\/)/u,
    'another UI library',
  ],
  [/<(button|input|select|textarea|dialog)[\s>]/u, 'a bare native control (use Guadua’s)'],
  [/window\.(confirm|alert|prompt)\(/u, 'a browser dialog (use ConfirmDialog or useAsk)'],
  [/tabular-nums/u, 'tabular-nums (numbers share one face)'],
  [/@keyframes|animate-\[/u, 'motion of its own (theme.css draws it)'],
];

const changed = changedFiles().filter((file) => UI.test(file) && !NOT_UI.test(file));
if (changed.length === 0) {
  process.exit(0);
}

const reasons = [];
const offending = [];
for (const file of changed) {
  for (const line of addedLines(file)) {
    for (const [pattern, what] of LEAVES_GUADUA) {
      if (pattern.test(line)) {
        offending.push(`${file}: ${what}: ${line.trim().slice(0, 90)}`);
      }
    }
  }
}
if (offending.length > 0) {
  reasons.push(
    `These lines leave Guadua:\n${offending
      .slice(0, 12)
      .map((line) => `- ${line}`)
      .join('\n')}`
  );
}

const proofPath = join(root, '.guadua/proof.json');
const newest = Math.max(
  ...changed.filter((file) => existsSync(join(root, file))).map((file) => mtime(file)),
  0
);
if (!existsSync(join(root, 'guadua.shots.mjs'))) {
  reasons.push(
    'This project has no guadua.shots.mjs. Write it (guadua skill, «Look before done»), then run npx guadua-shots.'
  );
} else if (!existsSync(proofPath) || statSync(proofPath).mtimeMs < newest) {
  reasons.push(
    'The screens changed after their last pictures. Run npx guadua-shots (your dev server running).'
  );
} else {
  const proof = JSON.parse(readFileSync(proofPath, 'utf-8'));
  if (proof.problems > 0) {
    reasons.push(
      `The last pictures found ${proof.problems} problems: .guadua/shots/report.json. Fix them, run again.`
    );
  }
}

if (reasons.length > 0) {
  reasons.push(
    'Then open every picture in .guadua/shots/ yourself, and ask a fresh agent to review them against the guadua ' +
      'skill’s «Review a screen» list without your explanation. Fix what either finds before saying it is done.'
  );
  process.stdout.write(
    JSON.stringify({
      decision: 'block',
      reason: `Changed screens: ${changed.slice(0, 8).join(', ')}\n\n${reasons.join('\n\n')}`,
    })
  );
}

function readInput() {
  try {
    const text = readFileSync(0, 'utf-8').trim();
    return JSON.parse(text === '' ? '{}' : text);
  } catch {
    return {};
  }
}

/**
 * Git's answer, or nothing where Git is missing or refuses.
 * @param {string[]} args The arguments after `git`.
 * @returns {string} What Git printed.
 */
function git(...args) {
  try {
    return execFileSync('git', args, { cwd: root, encoding: 'utf-8', stdio: ['ignore', 'pipe', 'ignore'] });
  } catch {
    return '';
  }
}

/** Uncommitted and untracked files, and those in commits the upstream branch does not have yet. */
function changedFiles() {
  const local = git('status', '--porcelain', '--untracked-files=all')
    .split('\n')
    .filter(Boolean)
    .map((line) => line.slice(3).split(' -> ').pop() ?? '');
  const unpushed = git('diff', '--name-only', '@{upstream}...HEAD').split('\n').filter(Boolean);
  return [...new Set([...local, ...unpushed])];
}

/**
 * The lines a change adds to a file: all of an untracked one, the added lines of a tracked one.
 * @param {string} file The file, from the project's root.
 * @returns {string[]} The added lines.
 */
function addedLines(file) {
  const tracked = git('ls-files', '--error-unmatch', file) !== '';
  if (!tracked) {
    return existsSync(join(root, file)) ? readFileSync(join(root, file), 'utf-8').split('\n') : [];
  }
  const base = git('rev-parse', '--verify', '--quiet', '@{upstream}').trim() || 'HEAD';
  return git('diff', base, '--', file)
    .split('\n')
    .filter((line) => line.startsWith('+') && !line.startsWith('+++'))
    .map((line) => line.slice(1));
}

/**
 * When the file last changed.
 * @param {string} file The file, from the project's root.
 * @returns {number} Milliseconds since the epoch.
 */
function mtime(file) {
  return statSync(join(root, file)).mtimeMs;
}
