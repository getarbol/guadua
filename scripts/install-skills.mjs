#!/usr/bin/env node
/**
 * Links the package's agent skills into the project that installed it, so coding agents there (Claude Code,
 * Codex and others reading `.agents/skills`) learn the library at the version in use:
 *
 *   .agents/skills/guadua -> ../../node_modules/@arbol-ai/guadua/skills/guadua
 *   .claude/skills/guadua -> the same, unless .claude/skills already points at .agents/skills
 *
 * It runs as the package's `postinstall` (Bun runs it once the app lists `@arbol-ai/guadua` in
 * `trustedDependencies`) and by hand with `npx guadua-skills`. It never replaces a folder a person made,
 * never runs in CI or inside this repository, and never fails an install.
 */
import {
  cpSync,
  existsSync,
  lstatSync,
  mkdirSync,
  readFileSync,
  readdirSync,
  readlinkSync,
  rmSync,
  symlinkSync,
  writeFileSync,
} from 'node:fs';
import { dirname, join, relative, resolve } from 'node:path';

const packageDirectory = resolve(import.meta.dirname, '..');
const skillsDirectory = join(packageDirectory, 'skills');

/** Marks a copy made where links are not allowed, so the next install refreshes it. */
const COPY_MARKER = '.copied-by-guadua';

/** The project being installed into: where the install command ran. */
const projectDirectory = process.env.INIT_CWD ?? process.cwd();

try {
  if (shouldSkip()) {
    process.exit(0);
  }
  const linked = [];
  for (const skill of readdirSync(skillsDirectory)) {
    for (const folder of targetFolders()) {
      if (link(join(skillsDirectory, skill), join(folder, skill))) {
        linked.push(relative(projectDirectory, join(folder, skill)));
      }
    }
  }
  if (linked.length > 0) {
    console.log(`@arbol-ai/guadua: agent skill linked at ${linked.join(', ')}`);
  }
} catch (error) {
  console.warn(
    `@arbol-ai/guadua: skipped linking the agent skills (${error instanceof Error ? error.message : String(error)})`
  );
}

/** CI needs no skills, and this repository keeps its own canonical copy. */
function shouldSkip() {
  if (process.env.CI !== undefined && process.env.CI !== '' && process.env.CI !== 'false') {
    return true;
  }
  if (!existsSync(skillsDirectory) || !existsSync(join(projectDirectory, 'package.json'))) {
    return true;
  }
  const project = JSON.parse(readFileSync(join(projectDirectory, 'package.json'), 'utf-8'));
  return project.name === '@arbol-ai/guadua';
}

/** `.agents/skills`, plus `.claude/skills` when it is a folder of its own rather than a link to the first. */
function targetFolders() {
  const agents = join(projectDirectory, '.agents', 'skills');
  const claude = join(projectDirectory, '.claude', 'skills');
  mkdirSync(agents, { recursive: true });
  if (existsSync(claude) && lstatSync(claude).isSymbolicLink()) {
    return [agents];
  }
  mkdirSync(claude, { recursive: true });
  return [agents, claude];
}

/**
 * Points `destination` at `source`; returns false when it already does or a person's own folder is there.
 *
 * @param {string} source - The skill's folder inside the installed package.
 * @param {string} destination - Where the project's agents look for it.
 */
function link(source, destination) {
  const target = relative(dirname(destination), source);
  if (existsSync(join(destination, COPY_MARKER))) {
    rmSync(destination, { recursive: true });
  }
  if (existsSync(destination) || isLink(destination)) {
    if (!isLink(destination)) {
      return false;
    }
    if (readlinkSync(destination) === target) {
      return false;
    }
    rmSync(destination);
  }
  try {
    symlinkSync(target, destination, 'dir');
  } catch {
    // Windows without the right to create links: a copy, refreshed on every install.
    cpSync(source, destination, { recursive: true });
    writeFileSync(join(destination, COPY_MARKER), '');
  }
  return true;
}

/** @param {string} path - The file or folder to test. @returns {boolean} Whether it is a symbolic link. */
function isLink(path) {
  try {
    return lstatSync(path).isSymbolicLink();
  } catch {
    return false;
  }
}
