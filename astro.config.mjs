import { defineConfig, envField } from 'astro/config';
/*
 * Canonical addresses always belong to chedi.ee, so a search engine is never told to list a test address.
 * SHARE is where the picture for shared links is fetched from. Set it to https://chedi.ee on the day the domain moves.
 */
export default defineConfig({
  site: 'https://chedi.ee', trailingSlash: 'always', build: { inlineStylesheets: 'always' },
  image: { service: { entrypoint: 'astro/assets/services/sharp', config: { avif: { effort: 2 }, webp: { effort: 3 } } } },
  env: { schema: { SHARE: envField.string({ context: 'client', access: 'public', default: 'https://chedi-website.pihelpuugeorg.workers.dev' }) } },
});
