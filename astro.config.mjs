import { defineConfig } from 'astro/config';

export default defineConfig({
  output: 'static',
  outDir: process.env.PUBLIC_BOOKING_ENDPOINT === 'netlify' ? './dist-netlify' : './dist',
  site: process.env.SITE_URL || undefined,
  build: { inlineStylesheets: 'always' },
});
