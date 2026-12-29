// Turns dist/ into one flat folder with relative addresses, for a private preview that does not live at the root of a domain.
import { cpSync, readdirSync, readFileSync, rmSync, writeFileSync, mkdirSync } from 'node:fs';
const out = 'preview'; rmSync(out, { recursive: true, force: true }); mkdirSync(out);
for (const d of ['brand', 'dishes', 'film', 'fonts', 'photos']) cpSync(`dist/${d}`, `${out}/${d}`, { recursive: true });
mkdirSync(`${out}/js`); const [js] = readdirSync('dist/_astro').filter((f) => f.endsWith('.js')); cpSync(`dist/_astro/${js}`, `${out}/js/site.js`);
for (const f of ['favicon.svg', 'apple-touch-icon.png']) cpSync(`dist/${f}`, `${out}/${f}`);
const pages = { '/': 'index.html', '/en/': 'en.html', '/menuu/': 'menuu.html', '/en/menu/': 'en-menu.html' };
const search = '<meta name="claude:search" content="Preview of a new website for Restaurant Chedi in Tallinn, a Far East fine dining restaurant. Carved folding doors open on the dining room, cherry blossom petals fall, a turning table shows the dishes, a folding screen shows the room, and there is a full menu with prices, booking and a map. Dark wine red with cherry blossoms, in Estonian and English.">';
for (const [path, file] of Object.entries(pages)) {
  let h = readFileSync(`dist${path}index.html`, 'utf8');
  h = h.replace(/href="(\/(?:en\/)?(?:menuu\/|menu\/)?)(#[a-z]+)?"/g, (m, p, x = '') => (pages[p] ? `href="${pages[p]}${x}"` : m));
  h = h.replace(/(["'(,]\s?|\s)\/(_astro|brand|dishes|film|fonts|photos|favicon|apple-touch)/g, '$1$2');
  h = h.replace('<html ', '<html data-preview ').replace('</title>', `</title>${search}<meta name="robots" content="noindex">`);
  h = h.replaceAll(`_astro/${js}`, 'js/site.js');
  const left = h.match(/(?:src|href|poster|srcset)="\/[^/][^"]*"|url\(\/[^)]*\)/g); if (left) throw new Error(`${file}: ${left.slice(0, 4)}`);
  writeFileSync(`${out}/${file}`, h);
}
console.log('preview ready');
