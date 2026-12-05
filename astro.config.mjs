import { defineConfig } from 'astro/config';

export default defineConfig({
  site: 'https://forwardfromhere.space',
  output: 'static',
  trailingSlash: 'always',
  build: { format: 'directory' },
});
