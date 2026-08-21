import { defineConfig } from 'astro/config';
import { rehypeGuide } from './src/utils/rehype-guide.ts';

export default defineConfig({
  output: 'static',
  site: 'https://communication-handbook.vercel.app',
  markdown: {
    rehypePlugins: [rehypeGuide],
  },
});
