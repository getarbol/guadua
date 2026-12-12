import { docsCollection } from '@cloudflare/nimbus-docs/content';
// `z` re-exported from `astro:content` is deprecated; import it from
// `astro/zod` (the pattern nimbus-docs' own schema helpers document).
import { z } from 'astro/zod';
import { defineCollection } from 'astro:content';

export const collections = {
  docs: defineCollection(
    docsCollection({
      schemaFields: {
        // Nimbus docs are agent-friendly by default. Set `audience: human`
        // to flag a page that's written primarily for human readers.
        audience: z.literal('human').optional(),
        // A component page's category (generated from its examples file); the
        // components index groups by it.
        category: z.string().optional(),
        // Where the page's subject is written, on GitHub: the header's "View source" link.
        source: z.string().url().optional(),
      },
    })
  ),
};
