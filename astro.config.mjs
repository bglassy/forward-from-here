import { defineConfig } from 'astro/config';
import cloudflare from '@astrojs/cloudflare';

export default defineConfig({
  site: 'https://forwardfromhere.space',
  session: false,
  output: 'server',
  adapter: cloudflare({ imageService: 'passthrough', session: false }),
  trailingSlash: 'never',
  build: { format: 'file' },
});
