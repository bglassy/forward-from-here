import { defineConfig } from 'astro/config';

export default defineConfig({
  site: 'https://forwardfromhere.space',
  output: 'static',
  trailingSlash: 'never',
  build: { format: 'file' },
});
