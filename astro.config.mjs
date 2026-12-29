import { defineConfig } from 'astro/config';
// The address in share cards and search tags. Change it to https://chedi.ee when the website moves there.
export default defineConfig({ site: 'https://chedi-website.pihelpuugeorg.workers.dev', build: { inlineStylesheets: 'always' }, trailingSlash: 'always' });
