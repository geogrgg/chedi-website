/** The letter to the events team, already begun. The website itself never sees what the guest writes in it. */
import { copy } from './copy'; import { facts, type Lang } from './site';
export const letter = (lang: Lang, kind = '') => { const g = copy[lang].groups; return `mailto:${facts.events}?subject=${encodeURIComponent(kind ? `${kind}, ${g.short}` : g.subject)}&body=${encodeURIComponent(g.body.map((l) => l.replace('{kind}', kind)).filter((l) => kind || !/: $/.test(l)).join('\r\n'))}`; };
