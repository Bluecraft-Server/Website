import { defineConfig } from 'astro/config';

export default defineConfig({
  site: 'https://www.bluecraft.top',
  output: 'static',
  build: {
    assets: '_astro',
  },
  image: {
    service: {
      entrypoint: 'astro/assets/services/sharp',
    },
  },
});
