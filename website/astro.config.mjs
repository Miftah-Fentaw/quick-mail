// @ts-check
import { defineConfig } from 'astro/config';

import { site } from './src/site.ts';

export default defineConfig({
  site: site.url || undefined,
  // Keeps the space where a line in the code breaks before a link or bold text.
  compressHTML: true,
  devToolbar: { enabled: false },
  // The minifier puts animation-timeline inside animation, which Chrome ignores.
  vite: { build: { cssMinify: false } },
});
