/** Vite bundles the public entries and puts the package stylesheets beside them. */
import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import { defineConfig } from 'vite-plus';

import { buildGuestCss } from './scripts/guest-css';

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
});
