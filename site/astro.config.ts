import cloudflare from '@astrojs/cloudflare';
import react from '@astrojs/react';
import nimbus, { defineConfig as defineNimbusConfig } from '@cloudflare/nimbus-docs';
import { tableScroll } from '@cloudflare/nimbus-docs/markdown';
import tailwindcss from '@tailwindcss/vite';
import { defineConfig } from 'astro/config';

import { generateComponentPages } from './src/lib/component-pages';
import { scopeExamplesCss } from './src/lib/scope-examples-css';

// The component pages come from the library's *.examples.tsx files, written
// before Astro reads the content (src/lib/component-pages.ts).
generateComponentPages();

// Live examples have no Markdown form: the code under each one carries it.
const leaveOut = { revision: 'examples-v1', render: () => '' };

const nimbusConfig = defineNimbusConfig({
  site: 'https://guadua.getarbol.com',
  title: 'Guadua',
  description:
    "@arbol-ai/guadua: Árbol's calm, legible interface, the React components and CSS Folium is drawn with, and the rules and reasons behind every size, colour and duration.",
  locale: 'en',
  github: 'https://github.com/getarbol/guadua',
  socialImageAlt: 'Guadua documentation',
  // Docs render on request, so every page answers `Accept: text/markdown` at
  // its own URL (Markdown negotiation); the MCP server needs the Worker too.
  rendering: { default: 'request' },
  // /mcp: a read-only MCP server with list_pages and get_page over the
  // published Markdown, and its card at /mcp/server-card.
  agents: { mcp: true },
  // Explicit top-level order: start → agents → guides → components → system →
  // internals. Folder `sidebar.group.label` still names each group.
  sidebar: {
    items: [
      'index',
      { label: 'Get started', autogenerate: { directory: 'get-started' } },
      { label: 'For agents', autogenerate: { directory: 'for-agents' } },
      { label: 'Guides', autogenerate: { directory: 'guides' } },
      { label: 'Components', autogenerate: { directory: 'components' } },
      { label: 'System', autogenerate: { directory: 'system' } },
      { label: 'Internals', autogenerate: { directory: 'internals' } },
    ],
  },
});

export default defineConfig({
  // nimbus:adapter
  output: 'server',
  // The site shows no optimized images (social cards are drawn at build), so
  // the Worker needs no Cloudflare Images binding.
  adapter: cloudflare({ prerenderEnvironment: 'node', imageService: 'passthrough' }),
  // No Astro sessions, so the adapter adds no SESSION KV binding.
  session: false,
  // No Astro prefetch: the getarbol.com zone answers a plain prefetch of a
  // Worker with a 503. BaseLayout's speculation rules prerender instead.
  prefetch: false,
  vite: {
    // Tailwind v4 via its Vite plugin (the PostCSS plugin doesn't build under
    // Astro 7's Vite 8 bundler).
    plugins: [tailwindcss()],
    css: {
      postcss: { plugins: [scopeExamplesCss('/src/components/examples/examples.css')] },
    },
    // The examples import the library's source from ../src, whose packages
    // resolve from the repository's node_modules: one React for everything.
    resolve: {
      dedupe: ['react', 'react-dom', '@ui-sdk/react', '@ui-sdk/core'],
    },
  },
  integrations: [
    react(),
    nimbus(nimbusConfig, {
      // Authoring rules are opt-in by design. The two below are the
      // load-bearing pair: frontmatter has to validate against the content
      // schema, and broken internal links are 404s for readers.
      rules: {
        'nimbus/frontmatter-shape': 'error',
        'nimbus/internal-link': 'error',
      },
      markdown: {
        // Wrap wide tables so they scroll instead of overflowing the page
        // (styled by `.nb-table-scroll` in src/styles/prose.css).
        hastPlugins: [tableScroll()],
        // `## Install {#install}` gives a heading a fixed id.
        features: { headingAttributes: true },
        componentMap: {
          ExampleFrame: leaveOut,
          Example: leaveOut,
        },
      },
    }),
  ],
});
