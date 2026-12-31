/**
 * The library's one Vite+ configuration (`vp`): lint, format, packaging and the commit hook. The documentation site
 * (site/) is an Astro project with its own config and checks (`bun run site:check`); Vite+ formats it.
 *
 * - `vp check`: Oxfmt, then Oxlint with Ultracite's presets and type-aware rules, then the type check.
 * - `vp pack`: tsdown bundles each public entry into one ESM file with its declarations under dist/, keeps
 *   every dependency and peer as an import, and puts the stylesheets beside them.
 * - `vp fmt`: Oxfmt over the library and the documentation site, generated pages aside.
 * - `vp staged`: the pre-commit hook (.vite-hooks/pre-commit, installed by `vp config` on `bun install`) checks
 *   and fixes the staged files.
 */
import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import ultraciteFormat from 'ultracite/oxfmt';
import core from 'ultracite/oxlint/core';
import reactRules from 'ultracite/oxlint/react';
import { defineConfig } from 'vite-plus';

import { buildGuestCss } from './scripts/guest-css';

/** Generated and vendored files that neither lint nor format touch. */
const GENERATED = [
  '**/dist/**',
  '**/.astro/**',
  'site/src/generated/**',
  'site/src/content/docs/components/**',
  'site/src/content/docs/system/**',
  'site/public/**',
  'site/skills/**',
  '**/coverage/**',
  '**/.wrangler/**',
  '.agents/**',
  '.claude/**',
  '.codex/**',
  'skills/**',
];

/** What lint leaves out besides: the documentation site, which Astro and Nimbus check (`bun run site:check`). */
const IGNORED = [...GENERATED, 'site/**'];

export default defineConfig({
  plugins: [react(), tailwindcss()],
  pack: {
    entry: {
      index: 'src/index.ts',
      form: 'src/form.ts',
      markdown: 'src/markdown.ts',
      format: 'src/format.ts',
      pdf: 'src/pdf.ts',
      chat: 'src/chat.ts',
      'chat-eve': 'src/chat-eve.ts',
      'chat-assistant': 'src/chat-assistant.ts',
      audio: 'src/audio.ts',
      agent: 'src/agent.ts',
      // The worklet is loaded by address (`new URL(…, import.meta.url)`), never imported, so it is an entry of its
      // own: unbundled output keeps it at dist/audio/pcm-capture.worklet.js, beside the recorder that names it.
      'audio/pcm-capture.worklet': 'src/audio/pcm-capture.worklet.ts',
    },
    format: 'esm',
    platform: 'browser',
    target: 'es2022',
    outDir: 'dist',
    // Every component reads React state or context, so React Server Components must treat the entries
    // as client modules.
    banner: { js: "'use client';" },
    // One output file per source module, so an app's bundler loads each component with the page that
    // uses it instead of every component a later page needs on the first one.
    unbundle: true,
    dts: { generator: 'tsgo', tsconfig: 'tsconfig.build.json' },
    copy: [
      { from: 'src/theme.css', to: 'dist' },
      { from: 'src/brand.css', to: 'dist' },
      { from: 'src/fonts.css', to: 'dist' },
      { from: 'src/arbi-face.css', to: 'dist' },
    ],
    // The same look for a product drawn with another library: dist/guest.css.
    onSuccess: async () => {
      await buildGuestCss();
    },
    sourcemap: true,
    minify: false,
  },
  lint: {
    extends: [core, reactRules],
    jsPlugins: [{ name: 'vite-plus', specifier: 'vite-plus/oxlint-plugin' }],
    ignorePatterns: [...(core.ignorePatterns ?? []), ...IGNORED],
    rules: {
      'vite-plus/prefer-vite-plus-imports': 'error',
      // Components read top-down: the exported component first, the private pieces it uses below.
      'eslint/func-style': 'off',
      'eslint/no-use-before-define': 'off',
      // Variant maps and props keep their semantic order (base, variants, defaults), not an alphabetical one.
      'eslint/sort-keys': 'off',
      // Props interfaces extend ui-sdk's own, and an empty extension still documents the component.
      'typescript/consistent-type-definitions': 'off',
      'typescript/no-empty-interface': 'off',
      'typescript/no-empty-object-type': 'off',
      // A component and its props type share one name space by design (`Button`, `ButtonProps`).
      'eslint/no-redeclare': 'off',
      // A ui-sdk part re-exported as a constant carries the library's own JSDoc, which `export … from`
      // cannot (`export const PopoverTrigger = PopoverTriggerPart;`).
      'unicorn/prefer-export-from': 'off',
      'unicorn/no-useless-undefined': 'off',
      // The components came from Folium, whose house rules (Maximus's preset) allow what follows; a rule that
      // would change how they behave waits for its own change, with a proof, rather than a mechanical rewrite.
      // A condition reads a value's truth the way React code does: `if (error)`, `{label && …}`.
      'typescript/strict-boolean-expressions': 'off',
      // An effect returns its cleanup on one path and nothing on the others.
      'typescript/consistent-return': 'off',
      // A hook that resets a timer's result when its input changes sets state in its effect on purpose.
      'react/set-state-in-effect': 'off',
      // The spinner takes the place of a button's first icon, which only `Children` can find.
      'react/no-react-children': 'off',
      // An icon's paths are this package's own constants (src/components/icon/icons.ts), never input.
      'react/no-danger': 'off',
      // A setter passed straight to a ui-sdk part (`onValueChange={box.setText}`) is the handler.
      'react/jsx-handler-names': 'off',
      // A value made once and never replaced keeps only its first half of `useState`.
      'react/hook-use-state': 'off',
      // `useAsk` answers with a promise the dialog settles later.
      'promise/avoid-new': 'off',
      // React handlers drop a promise on purpose with `void`.
      'eslint/no-void': 'off',
      // A pattern's groups are read by position where it is one short line.
      'eslint/prefer-named-capture-group': 'off',
      // ui-sdk's Field labels its control through context, which the rule cannot see.
      'jsx-a11y/label-has-associated-control': 'off',
      // A live region that is not a form's result (a toast, a busy spinner) is a `status`, not an `<output>`.
      'jsx-a11y/prefer-tag-over-role': 'off',
      // A form listens for ⌘↵ to send itself.
      'jsx-a11y/no-noninteractive-element-interactions': 'off',
    },
    options: { typeAware: true, typeCheck: true },
    overrides: [
      {
        // The install script is plain JavaScript run by Node in the consumer's project, outside the
        // TypeScript program the type-aware rules read.
        files: ['scripts/**/*.mjs', 'scripts/**/*.ts'],
        rules: {
          // The lint's type program for scripts has no ES2023 library to know `toSorted`; `sort` runs on `map`'s copy.
          'unicorn/no-array-sort': 'off',
          'typescript/no-unsafe-argument': 'off',
          'typescript/no-unsafe-assignment': 'off',
          'typescript/no-unsafe-call': 'off',
          'typescript/no-unsafe-member-access': 'off',
          'typescript/no-unsafe-return': 'off',
          'typescript/strict-boolean-expressions': 'off',
          'unicorn/import-style': 'off',
        },
      },
    ],
  },
  // Ultracite's formatting with the house style of Arbol's apps: single quotes and 110 columns.
  fmt: {
    ...ultraciteFormat,
    printWidth: 110,
    singleQuote: true,
    proseWrap: 'preserve',
    ignorePatterns: [
      ...(ultraciteFormat.ignorePatterns ?? []),
      // The site is formatted too: its TypeScript, styles, JSON and prose pages.
      ...GENERATED,
      'bun.lock',
      'CHANGELOG.md',
      'CLAUDE.md',
      'AGENTS.md',
    ],
  },
  staged: {
    '*': 'vp check --fix',
  },
});
