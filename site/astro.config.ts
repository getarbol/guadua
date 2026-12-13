import cloudflare from '@astrojs/cloudflare';
import react from '@astrojs/react';
import nimbus, { defineConfig as defineNimbusConfig } from '@cloudflare/nimbus-docs';
import { tableScroll } from '@cloudflare/nimbus-docs/markdown';
import tailwindcss from '@tailwindcss/vite';
import { defineConfig } from 'astro/config';

import { generateComponentPages } from './src/lib/component-pages';
import { scopeExamplesCss } from './src/lib/scope-examples-css';

// The component, Foundations and Patterns pages come from the library's
// *.examples.tsx files and docs/, written before Astro reads the content
// (src/lib/component-pages.ts). It answers the redirects from the addresses
// those pages had before.
const generated = generateComponentPages();

// Addresses the site used to have, so links already shared keep working.
const redirects: Record<string, string> = {
  ...generated.redirects,
  '/get-started/': '/start/installation/',
  '/get-started/installation/': '/start/installation/',
  '/get-started/setup/': '/start/setup/',
  '/get-started/package-map/': '/start/package-map/',
  '/guides/': '/blocks/',
  '/guides/the-idea/': '/',
  '/guides/building-a-screen/': '/start/first-screen/',
  '/guides/the-shell/': '/blocks/screens/app-shell/',
  // The whole screens moved under /blocks/screens/ when the blocks became exports (0.5.0); /blocks/list-page/,
  // /blocks/record-page/ and /blocks/settings-page/ are now the pages of those blocks, and link to their screens.
  '/blocks/app-shell/': '/blocks/screens/app-shell/',
  '/blocks/document-page/': '/blocks/screens/document-page/',
  '/blocks/chat/': '/blocks/screens/chat/',
  '/guides/motion/': '/patterns/animations/',
  '/guides/tanstack/': '/patterns/tanstack/',
  '/guides/text-and-languages/': '/patterns/text-and-languages/',
  '/internals/': '/internals/contributing/',
};

// Live examples have no Markdown form: the code under each one carries it.
const leaveOut = { revision: 'examples-v1', render: () => '' };

const nimbusConfig = defineNimbusConfig({
  site: 'https://guadua.getarbol.com',
  title: 'Guadua',
  description:
    "@arbol-ai/guadua: Arbol's calm, legible interface, the React components and CSS Folium is drawn with, and the rules and reasons behind every size, colour and duration.",
  locale: 'en',
  github: 'https://github.com/getarbol/guadua',
  socialImageAlt: 'Guadua documentation',
  // Docs render on request, so every page answers `Accept: text/markdown` at
  // its own URL (Markdown negotiation); the MCP server needs the Worker too.
  // Changelog list/RSS/OG stay prerendered; release pages follow request mode
  // like the rest of the Worker (Markdown negotiation + MCP).
  rendering: { default: 'request', collections: { changelog: 'request' } },
  // /mcp: a read-only MCP server with list_pages and get_page over the
  // published Markdown, and its card at /mcp/server-card.
  agents: { mcp: true },
  // The top-level order is this list, as Kumo's: the guides (Start,
  // Foundations), then Components, Blocks and Chat, each A to Z, then
  // Patterns and the pages for agents. Inside a group, `sidebar.order` sorts
  // its pages (a folder's index page leads with order 0 and a label of its
  // own, so a group's name never repeats as its first child); generated pages
  // carry no order, so they list A to Z after the hand-written ones (Blocks:
  // its overview, then Screens, then the blocks). Components, Blocks and
  // Chat fold unless the page is one of them (sixty names would push every
  // later group off the screen). Internals is for maintainers: it comes last, folded.
  sidebar: {
    items: [
      'index',
      { label: 'Start', autogenerate: { directory: 'start' } },
      { label: 'Foundations', autogenerate: { directory: 'foundations' } },
      { label: 'Brand', autogenerate: { directory: 'brand' } },
      { label: 'Components', autogenerate: { directory: 'components' }, collapsed: true },
      { label: 'Blocks', autogenerate: { directory: 'blocks' }, collapsed: true },
      { label: 'Chat', autogenerate: { directory: 'chat' }, collapsed: true },
      { label: 'Patterns', autogenerate: { directory: 'patterns' } },
      { label: 'For agents', autogenerate: { directory: 'for-agents' } },
      { label: 'Internals', autogenerate: { directory: 'internals' }, collapsed: true },
      { label: 'Changelog', link: '/changelog/' },
    ],
  },
});

export default defineConfig({
  redirects,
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
        'nimbus/description-required': 'error',
        'nimbus/internal-link': 'error',
        'nimbus/redirected-link': 'warn',
        'nimbus/image-ref': 'error',
        'nimbus/single-h1': 'error',
        'nimbus/heading-hierarchy': 'warn',
        'nimbus/code-block-lang': 'error',
        'nimbus/no-self-host-url': 'warn',
        'nimbus/heading-punctuation': 'warn',
        'nimbus/duplicate-heading-text': 'warn',
        'nimbus/bare-url': 'warn',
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
