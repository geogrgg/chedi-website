# Chedi website

Static Astro site in Estonian and English. `npm install`, `npm run dev`, `npm run build` (output in `dist/`).

- Menu: `src/data/menu.ts`. Hours, contacts and texts: `src/data/site.ts`. Holidays go in `hours.specials`.
- Cherry blossom: `src/scripts/petals.ts`. Turning table, folding screen, map and page changes: `src/scripts/main.ts`.
- `npm run artifact` makes `preview/`, a private preview with relative addresses.
- Map data © OpenStreetMap contributors (ODbL). Fonts: Philosopher, Montserrat, Noto Serif (OFL). Photos by R. Kooskora.

## Going live

Cloudflare builds `main` and puts it on the test address, which search engines are told to skip. Settings are in `wrangler.jsonc`.
chedi.ee is not connected. To move there: change `site` in `astro.config.mjs` and add the domain in `wrangler.jsonc`, after the owner has said yes.
