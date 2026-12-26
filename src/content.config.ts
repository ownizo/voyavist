import { defineCollection } from 'astro:content';
import { z } from 'astro/zod';
import { glob } from 'astro/loaders';
import { GUIDE_KEYS } from './routes';

const locale = z.enum(['en', 'fr']);

const guides = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/guides', generateId: ({ entry }) => entry.replace(/\.md$/, '') }),
  schema: z.object({
    locale,
    key: z.enum(GUIDE_KEYS as [string, ...string[]]),
    group: z.enum(['who', 'policy', 'problem', 'place']),
    title: z.string().max(90),
    seoTitle: z.string().max(62).optional(),
    description: z.string().min(70).max(170),
    /** Short answer shown above the article. */
    answer: z.string().max(520),
    published: z.coerce.date(),
    updated: z.coerce.date(),
    /** Day every source of the guide was last checked. Leave out if any was not. */
    checked: z.coerce.date().optional(),
    tool: z.enum(['annual', 'flight']).optional(),
    /** Query string that prefills the comparison form. */
    compare: z.string().default(''),
    image: z.string().optional(),
    sources: z.array(z.object({ title: z.string(), url: z.string().url() })).min(2)
  })
});

const legal = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/legal', generateId: ({ entry }) => entry.replace(/\.md$/, '') }),
  schema: z.object({ locale, key: z.enum(['terms', 'privacy']), title: z.string(), description: z.string() })
});

export const collections = { guides, legal };
