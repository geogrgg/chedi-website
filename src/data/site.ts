import raw from '../../content/restaurant.json';
import type { Hours, Lang, Slot } from './hours';
export type { Lang };
/** Address, contacts and opening hours, read from content/restaurant.json. */
const D = ['monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday', 'sunday'] as const;
const time = /^([01]\d|2[0-3]):[0-5]\d$/;
type Holiday = { from: string; to?: string; closed?: boolean; open?: string; close?: string; note?: { et: string; en: string } };
const week = raw.hours as Record<(typeof D)[number], string[] | null>;
for (const d of D) { const s = week[d]; if (s && (s.length !== 2 || !s.every((t) => time.test(t)))) throw new Error(`content/restaurant.json: ${d} should look like ["12:00", "23:00"] or null`); }
export const hours: Hours = {
  weekly: D.map((d) => week[d] as Slot),
  specials: (raw.holidays as Holiday[]).map((h) => { if (!h.closed && !(time.test(h.open ?? '') && time.test(h.close ?? ''))) throw new Error(`content/restaurant.json: the holiday from ${h.from} needs "closed": true or both "open" and "close"`); return { from: h.from, to: h.to ?? h.from, closed: !!h.closed, open: h.open, close: h.close, label: h.note }; }),
  closures: [],
};
/** Days on which the sign promises nothing, because the hours are not confirmed. */
export const askByPhone = raw.askByPhone as string[];
export const facts = { ...raw, tel: raw.phone.replace(/[^+\d]/g, '') };
const where = encodeURIComponent(`Restoran Chedi, ${raw.street}, ${raw.postal} ${raw.city}`);
export const route = { google: `https://www.google.com/maps/dir/?api=1&destination=${where}`, apple: `https://maps.apple.com/?daddr=${where}` };
export type PageId = 'home' | 'menu' | 'groups' | 'privacy';
export const paths: Record<PageId, Record<Lang, string>> = { home: { et: '/', en: '/en/' }, menu: { et: '/menuu/', en: '/en/menu/' }, groups: { et: '/gruppidele/', en: '/en/groups/' }, privacy: { et: '/privaatsus/', en: '/en/privacy/' } };
