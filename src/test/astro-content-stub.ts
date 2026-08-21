// Test-only stub for the `astro:content` virtual module.
// Astro injects this module at build time; Vitest runs outside Astro so we
// provide a minimal stand-in. Only the type surface and a no-op getCollection
// are needed — pure-function tests never call getCollection.
export async function getCollection(_name: string): Promise<never[]> {
  return [];
}

export type CollectionEntry<_C extends string = string> = {
  id: string;
  data: {
    title: string;
    slug: string;
    group: string;
    tags: string[];
    summary: string;
    related?: string[];
    order?: number;
  };
  body: string;
  collection: string;
  render: () => Promise<{
    Content: () => unknown;
    headings: never[];
    remarkPluginFrontmatter: Record<string, never>;
  }>;
};
