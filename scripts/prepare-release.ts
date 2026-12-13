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
  // Keep site-only commits out of the fallback release notes.
  const history = git(
    'log',
    '--format=%s',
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
    .split('\n')
    .map((commit) => commit.trim())
    .filter(Boolean);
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

  const lines = changes.map((subject) => `- ${subject}`);
  const notes = lines.join('\n') || '- Update the published package.';
  writeFileSync(
    'CHANGELOG.md',
    changelog.replace(heading[0], () => `${title}\n\n${notes}\n\n${heading[0]}`)
  );
}

function prepareRelease(tag: string) {
  const { version } = readManifest(readFileSync('package.json', 'utf-8'));
  const released = /^v0\.8\.(0|[1-9]\d*)$/u.exec(tag);
  if (!released) {
    throw new Error(`Expected a Guadua 0.8.x release, received ${tag}`);
  }
  const nextVersion = `0.8.${Number(released[1]) + 1}`;
  // A retry can start after the workflow committed the next patch but before npm or GitHub published it.
  if (`v${version}` !== tag && version !== nextVersion) {
    throw new Error(`Expected ${tag.slice(1)} or the pending patch ${nextVersion} in package.json`);
  }
  git('merge-base', '--is-ancestor', tag, 'HEAD');
  if (`v${version}` === tag) {
    if (!hasPackageChanges(tag)) {
      console.log(`Package unchanged since ${tag}.`);
      return;
    }
    execFileSync('npm', ['version', 'patch', '--no-git-tag-version', '--ignore-scripts'], {
      stdio: 'inherit',
    });
  }
  writeNotes(nextVersion, readChanges(tag));
}

prepareRelease(process.argv[2] ?? '');
