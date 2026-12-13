import { markdownRoute } from '@cloudflare/nimbus-docs/agent-endpoints';

/**
 * Strip Sätteri heading-attribute markers (`## Title {#id}`) from agent Markdown.
 * HTML keeps the fixed ids; the Markdown surface should stay plain CommonMark.
 */
const stripHeadingAttributes = (markdown: string) =>
  markdown.replace(/^(#{1,6}[^\n]*?)\s+\{#[^}\n]+\}(\s*)$/gmu, '$1$2');

export const { GET } = markdownRoute({
  body: (markdown) => stripHeadingAttributes(markdown),
});
