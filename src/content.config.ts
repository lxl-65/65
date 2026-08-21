import { defineCollection, z } from 'astro:content';
import { glob } from 'astro/loaders';

const cards = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/cards' }),
  schema: z.object({
    title: z.string(),
    slug: z.string(),
    group: z.string(),
    tags: z.array(z.string()),
    summary: z.string(),
    related: z.array(z.string()).optional(),
    order: z.number().optional(),
  }),
});

export const collections = { cards };
