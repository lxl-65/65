import { defineConfig } from 'vitest/config';
import { fileURLToPath } from 'node:url';

// `astro:content` is a virtual module injected by Astro at build time.
// Vitest runs outside Astro, so we alias it to a stub that provides the
// same surface (getCollection + CollectionEntry type) the source code imports.
export default defineConfig({
  test: {
    include: ['src/**/*.test.ts'],
  },
  resolve: {
    alias: {
      'astro:content': fileURLToPath(
        new URL('./src/test/astro-content-stub.ts', import.meta.url),
      ),
    },
  },
});
