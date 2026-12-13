import { withBase } from '@cloudflare/nimbus-docs/runtime';
import { config } from 'virtual:nimbus/config';

export const prerender = true;

// The search and AI crawlers, named so each finds itself listed; their rules
// are everyone's. The same list as www.getarbol.com's robots.txt, which
// allows every crawler, AI ones included.
const CRAWLERS = [
  'GPTBot',
  'OAI-SearchBot',
  'ChatGPT-User',
  'ClaudeBot',
  'Claude-SearchBot',
  'Claude-User',
  'Googlebot',
  'Google-Extended',
  'GoogleOther',
  'Google-CloudVertexBot',
  'Bingbot',
  'Applebot',
  'Applebot-Extended',
  'PerplexityBot',
  'Perplexity-User',
  'meta-externalagent',
  'meta-externalfetcher',
  'FacebookBot',
  'Amazonbot',
  'MistralAI-User',
  'cohere-ai',
  'DuckAssistBot',
  'DuckDuckBot',
  'YouBot',
  'Bytespider',
  'CCBot',
  'AI2Bot',
  'Diffbot',
];

export function GET() {
  const url = (path: string) => new URL(withBase(path, import.meta.env.BASE_URL), config.site).href;
  const host = new URL(config.site).host;
  const body = [
    `# robots.txt for ${host} (${config.title})`,
    '# The whole site is open: search engines, assistants and AI companies may read, cite,',
    '# index and train on this documentation. No crawler is blocked.',
    '#',
    '# One group holds every crawler. The search and AI crawlers are named so each one finds',
    "# itself listed; their rules are the same as everyone else's.",
    '#',
    '# Search, AI answers and AI training are allowed. Only standard robots.txt',
    '# directives are used so crawler validators can parse every rule.',
    '#',
    '# Content Signals (https://contentsignals.org/): search indexing, AI answers, and training.',
    '',
    'User-agent: *',
    ...CRAWLERS.map((agent) => `User-agent: ${agent}`),
    'Allow: /',
    'Content-Signal: ai-train=yes, search=yes, ai-input=yes',
    '',
    `Sitemap: ${url('/sitemap-index.xml')}`,
    '',
    `# For agents: ${url('/llms.txt')} | ${url('/llms-full.txt')} | ${url('/mcp')}`,
    '# Every page has a Markdown version: /path/ -> /path/index.md',
    `# Discovery: ${url('/.well-known/ard.json')}`,
    '',
  ].join('\n');

  return new Response(body, {
    headers: { 'Content-Type': 'text/plain; charset=utf-8' },
  });
}
