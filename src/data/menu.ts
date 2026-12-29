/** The menu, read from content/menu.json. A mistake there stops the build, so the live website never shows a broken menu. */
import raw from '../../content/menu.json';
import type { Lang } from './hours';
export type Words = { name: string; text?: string };
export type Dish = { id: string; price: number; zh?: string; et: Words; en: Words };
export type Group = { id: string; zh: string; et: string; en: string; photos: string[]; dishes: Dish[] };
export const menu = raw.groups as Group[];

const fail = (m: string): never => { throw new Error(`content/menu.json: ${m}`); };
const ids = new Set<string>();
for (const g of menu) {
  for (const x of [g, ...g.dishes]) { if (!/^[a-z0-9-]+$/.test(x.id)) fail(`"${x.id}" may only have small letters, digits and hyphens`); if (ids.has(x.id)) fail(`"${x.id}" is there twice`); ids.add(x.id); }
  for (const d of g.dishes) { if (typeof d.price !== 'number' || !(d.price > 0)) fail(`the price of "${d.id}" has to be a number, without a euro sign or quotation marks`); if (!d.et?.name || !d.en?.name) fail(`"${d.id}" needs a name in both languages`); }
}
export const count = menu.reduce((n, g) => n + g.dishes.length, 0);
/** 15 stays 15, and 15.5 becomes 15.50 (15,50 in Estonian). */
export const price = (n: number, lang: Lang) => (Number.isInteger(n) ? String(n) : n.toFixed(2).replace('.', lang === 'et' ? ',' : '.'));
/** The dishes on the turning table, in the order they stand on it. */
export const table = raw.table.map((id) => { const g = menu.find((x) => x.dishes.some((d) => d.id === id)); if (!g) return fail(`"table" names "${id}", which is not on the menu`); return { ...g.dishes.find((d) => d.id === id)!, group: g }; });
