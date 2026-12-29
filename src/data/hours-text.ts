/** The live sign: "Avatud kuni 23.00", "Closed · Opens tomorrow at noon". Used in the browser and in the tests. */
import { status, type Hours, type Lang } from './hours.ts';
const ON = { et: ['esmaspäeval', 'teisipäeval', 'kolmapäeval', 'neljapäeval', 'reedel', 'laupäeval', 'pühapäeval'], en: ['on Monday', 'on Tuesday', 'on Wednesday', 'on Thursday', 'on Friday', 'on Saturday', 'on Sunday'] };
const weekday = (d: string) => (new Date(`${d}T00:00Z`).getUTCDay() + 6) % 7;
export function sign(h: Hours, ask: string[], now: string, lang: Lang): string {
  const et = lang === 'et', s = status(h, now), day = s.open ? now.slice(0, 10) : s.next?.date;
  if (ask.includes(now.slice(0, 10)) || (day && ask.includes(day))) return et ? 'Pühade lahtiolekuaeg telefonil' : 'Please call for holiday hours';
  if (s.open) return et ? `Avatud kuni ${s.until === '00:00' ? 'keskööni' : s.until.replace(':', '.')}` : `Open until ${s.until === '00:00' ? 'midnight' : s.until}`;
  if (!s.next) return et ? 'Suletud' : 'Closed';
  const { date, time, days } = s.next, when = days === 0 ? (et ? 'täna' : 'today') : days === 1 ? (et ? 'homme' : 'tomorrow') : days < 7 ? ON[lang][weekday(date)] : et ? `${Number(date.slice(8))}.${date.slice(5, 7)}` : `on ${Number(date.slice(8))}/${Number(date.slice(5, 7))}`;
  return et ? `Suletud · Avame ${when} kell ${time.replace(':', '.')}` : `Closed · Opens ${when} at ${time === '12:00' ? 'noon' : time}`;
}
/** The week as rows, with equal days joined: [["T–N", "12.00–23.00"], …]. */
export function rows(h: Hours, lang: Lang): [string, string][] {
  const S = lang === 'et' ? ['E', 'T', 'K', 'N', 'R', 'L', 'P'] : ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'], out: { k: string; a: number; b: number }[] = [];
  for (let i = 0; i < 7; i++) { const k = h.weekly[i]?.join('–') ?? ''; const l = out.at(-1); if (l && l.k === k) l.b = i; else out.push({ k, a: i, b: i }); }
  if (out.length > 1 && out[0].k === out.at(-1)!.k) { const f = out.shift()!; out.at(-1)!.b = f.b; }
  const t = (k: string) => (k ? (lang === 'et' ? k.replaceAll(':', '.') : k) : lang === 'et' ? 'Suletud' : 'Closed');
  return out.map(({ k, a, b }) => [a === b ? S[a] : `${S[a]}–${S[b]}`, t(k)]);
}
