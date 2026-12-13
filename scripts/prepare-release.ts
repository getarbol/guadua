/// <reference types="node" />
/**
 * Prepare a release after building the package. npm compares what consumers install, including copied assets
 * and declaration files. A change to the site, an example or a build tool may leave that package untouched.
 */
import { execFileSync } from 'node:child_process';
import { readFileSync, writeFileSync } from 'node:fs';
import { isDeepStrictEqual } from 'node:util';

function git(...args: string[]) {
  return execFileSync('git', args, { encoding: 'utf-8' }).trim();
}

function readManifest(source: string) {
  const { devDependencies, overrides, packageManager, scripts, ...published } = JSON.parse(source);
  // Build inputs are reflected in dist/. Only the lifecycle scripts run in a consumer's project.
  const install = [scripts?.preinstall, scripts?.install, scripts?.postinstall];
  return { ...published, install };
}

function hasPackageChanges(tag: string) {
  const current = readManifest(readFileSync('package.json', 'utf-8'));
  const previous = readManifest(git('show', `${tag}:package.json`));
  if (!isDeepStrictEqual(current, previous)) {
    return true;
  }

  const files = execFileSync(
    'npm',
    [
      'diff',
      `--diff=@arbol-ai/guadua@${tag.slice(1)}`,
      '--diff=file:.',
      '--diff-name-only',
      '--ignore-scripts',
    ],
    { encoding: 'utf-8' }
  );
  return files
    .split('\n')
    .some(
      (file) => file && file !== 'package.json' && !/\.(mdx?|rst|txt)$|^(LICENSE|NOTICE)(\.|$)/iu.test(file)
    );
}

function readChanges(tag: string) {
  // A feature on the documentation site should not turn a package fix into a minor release.
  const history = git(
    'log',
    '--format=%s%n%b%x00',
    `${tag}..HEAD`,
    '--',
    'src',
    'brand',
    'skills',
    'scripts/install-skills.mjs',
    'scripts/check-ui-system.mjs',
    'package.json',
    'vite.config.ts',
    'tsconfig*.json',
    'bun.lock',
    ':(exclude)src/**/*.examples.tsx',
    ':(exclude)src/docs',
    ':(exclude)**/*.md'
  );
  return history
    .split('\0')
    .map((commit) => commit.trim())
    .filter(Boolean);
}

function releaseType(changes: string[]) {
  if (changes.some((message) => /^(?:\w+(?:\([^)]*\))?!:|BREAKING[ -]CHANGE:)/mu.test(message))) {
    return 'major';
  }
  if (changes.some((message) => /^feat(?:\([^)]*\))?:/u.test(message))) {
    return 'minor';
  }
  return 'patch';
}

function writeNotes(version: string, changes: string[]) {
  const changelog = readFileSync('CHANGELOG.md', 'utf-8');
  const heading = /^## .+$/mu.exec(changelog);
  if (!heading) {
    throw new Error('Expected a release heading in CHANGELOG.md');
  }
  if (heading[0].startsWith(`## ${version} `)) {
    return;
  }

  const date = new Date().toISOString().slice(0, 10);
  const title = `## ${version} (${date})`;
  if (heading[0].trim() === '## Unreleased') {
    writeFileSync('CHANGELOG.md', changelog.replace(heading[0], title));
    return;
  }

  const lines = changes.map((message) => `- ${message.split('\n')[0]}`);
  const notes = lines.join('\n') || '- Update the published package.';
  writeFileSync(
    'CHANGELOG.md',
    changelog.replace(heading[0], () => `${title}\n\n${notes}\n\n${heading[0]}`)
  );
}

function prepareRelease(tag: string) {
  const { version } = readManifest(readFileSync('package.json', 'utf-8'));
  const stable = /^v(0|[1-9]\d*)\.(0|[1-9]\d*)\.(0|[1-9]\d*)$/u;
  if (
    !(stable.test(tag) && stable.test(`v${version}`)) ||
    `v${version}`.localeCompare(tag, 'en', { numeric: true }) < 0
  ) {
    throw new Error(`Expected a stable version at or above ${tag}`);
  }
  git('merge-base', '--is-ancestor', tag, 'HEAD');
  const changes = readChanges(tag);
  if (`v${version}` === tag) {
    if (!hasPackageChanges(tag)) {
      console.log(`Package unchanged since ${tag}.`);
      return;
    }
    execFileSync('npm', ['version', releaseType(changes), '--no-git-tag-version', '--ignore-scripts'], {
      stdio: 'inherit',
    });
  }
  // An explicit bump or a retry after the version commit already has its release number.
  const next = readManifest(readFileSync('package.json', 'utf-8'));
  writeNotes(next.version, changes);
}

prepareRelease(process.argv[2] ?? '');
