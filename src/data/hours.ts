/**
 * Opening hours. One set of data drives the printed hours, the live status, the holiday
 * notes, the table panel and the structured data. Everything is Tallinn wall-clock time,
 * so daylight saving needs no special handling. Used on the server and in the browser.
 */
export type Lang = 'et' | 'en';
export type Text = { et: string; en: string };
export type Slot = [open: string, close: string] | null;
export type Special = { from: string; to: string; closed: boolean; open?: string; close?: string; label?: Text };
export type Closure = { from: string; to: string; label?: Text };
/** weekly runs Monday to Sunday. Specials cover whole dates; closures run between two moments. */
export type Hours = { weekly: Slot[]; specials: Special[]; closures: Closure[] };
export type Status = { open: true; until: string } | { open: false; next: { date: string; time: string; days: number } | null };

const DAYS = {
  et: { short: ['E', 'T', 'K', 'N', 'R', 'L', 'P'], on: ['esmaspäeval', 'teisipäeval', 'kolmapäeval', 'neljapäeval', 'reedel', 'laupäeval', 'pühapäeval'] },
  en: { short: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'], on: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'] },
};
const MONTHS = {
  et: ['jaanuar', 'veebruar', 'märts', 'aprill', 'mai', 'juuni', 'juuli', 'august', 'september', 'oktoober', 'november', 'detsember'],
  etOn: ['jaanuaril', 'veebruaril', 'märtsil', 'aprillil', 'mail', 'juunil', 'juulil', 'augustil', 'septembril', 'oktoobril', 'novembril', 'detsembril'],
  en: ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'],
};

/** Tallinn wall clock as YYYY-MM-DDTHH:mm, which sorts and compares as text. */
export function tallinn(at: Date | number = Date.now()): string {
  const p = Object.fromEntries(new Intl.DateTimeFormat('en-GB', { timeZone: 'Europe/Tallinn', year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit', hourCycle: 'h23' }).formatToParts(at).map((x) => [x.type, x.value]));
  return `${p.year}-${p.month}-${p.day}T${p.hour}:${p.minute}`;
}
export const addDays = (date: string, n: number) => new Date(Date.parse(`${date}T00:00Z`) + n * 864e5).toISOString().slice(0, 10);
const weekday = (date: string) => (new Date(`${date}T00:00Z`).getUTCDay() + 6) % 7;

/** The span a date is open, ignoring short closures. A close at or before opening runs past midnight. */
export function spanOn(h: Hours, date: string): [string, string] | null {
  const s = h.specials.filter((x) => x.from <= date && date <= x.to).at(-1);
  const slot: Slot = s ? (s.closed || !s.open || !s.close ? null : [s.open, s.close]) : h.weekly[weekday(date)];
  if (!slot) return null;
  return [`${date}T${slot[0]}`, `${slot[1] <= slot[0] ? addDays(date, 1) : date}T${slot[1]}`];
}

export function status(h: Hours, now: string): Status {
  const today = now.slice(0, 10);
  const closures = [...h.closures].sort((a, b) => a.from.localeCompare(b.from));
  for (const d of [-1, 0]) {
    const span = spanOn(h, addDays(today, d));
    if (!span || now < span[0] || now >= span[1]) continue;
    if (closures.some((c) => c.from <= now && now < c.to)) continue;
    const cut = closures.find((c) => c.from > now && c.from < span[1]);
    return { open: true, until: (cut ? cut.from : span[1]).slice(11) };
  }
  for (let d = -1; d < 120; d++) {
    const span = spanOn(h, addDays(today, d));
    if (!span || span[1] <= now) continue;
    let at = span[0] > now ? span[0] : now;
    for (const c of closures) if (c.from <= at && at < c.to) at = c.to;
    if (at < span[1]) {
      const date = at.slice(0, 10);
      return { open: false, next: { date, time: at.slice(11), days: Math.round((Date.parse(`${date}T00:00Z`) - Date.parse(`${today}T00:00Z`)) / 864e5) } };
    }
  }
  return { open: false, next: null };
}

export function statusText(s: Status, lang: Lang): string {
  const et = lang === 'et';
  if (s.open) return et ? `Avatud · Kuni ${s.until}` : `Open now · Until ${s.until}`;
  if (!s.next) return et ? 'Hetkel suletud' : 'Closed for now';
  const { date, time, days } = s.next;
  const m = Number(date.slice(5, 7)) - 1;
  const n = Number(date.slice(8));
  const when = days === 0 ? (et ? 'täna' : 'today')
    : days === 1 ? (et ? 'homme' : 'tomorrow')
      : days < 7 ? DAYS[lang].on[weekday(date)]
        : et ? `${n}. ${MONTHS.etOn[m]}` : `on ${n} ${MONTHS.en[m]}`;
  return et ? `Avame ${when} kell ${time}` : `Opens ${when} at ${time}`;
}

/** The sign in the top bar, in two halves that never break inside: "Closed, opens on" and "Wednesday at 5 pm". */
export function sign(s: Status, lang: Lang): [string, string] {
  const et = lang === 'et';
  if (s.open) return [et ? 'Avatud' : 'Open', ''];
  if (!s.next) return [et ? 'Suletud' : 'Closed', ''];
  const { date, time, days } = s.next;
  const [h, min] = time.split(':').map(Number);
  const mm = String(min).padStart(2, '0');
  const hour = et ? `kell ${h}${min ? `.${mm}` : ''}` : `at ${h % 12 || 12}${min ? `:${mm}` : ''} ${h < 12 ? 'am' : 'pm'}`;
  const [m, n] = [Number(date.slice(5, 7)) - 1, Number(date.slice(8))];
  const when = days === 0 ? (et ? 'täna' : 'today')
    : days === 1 ? (et ? 'homme' : 'tomorrow')
      : days < 7 ? (et ? '' : 'on ') + DAYS[lang].on[weekday(date)]
        : et ? `${n}. ${MONTHS.etOn[m]}` : `on ${n} ${MONTHS.en[m]}`;
  return [et ? 'Suletud, avame' : when.startsWith('on ') ? 'Closed, opens on' : 'Closed, opens', `${when.replace(/^on /, '')} ${hour}`];
}

/** K–L 17:00–23:00 */
export function hoursText(h: Hours, lang: Lang): string {
  const short = DAYS[lang].short;
  const out: string[] = [];
  for (let i = 0; i < 7; i++) {
    const a = h.weekly[i];
    if (!a) continue;
    let j = i;
    while (j < 6 && h.weekly[j + 1]?.join() === a.join()) j++;
    out.push(`${short[i]}${j > i ? `${j === i + 1 ? ', ' : '–'}${short[j]}` : ''} ${a[0]}–${a[1]}`);
    i = j;
  }
  return out.join(', ') || (lang === 'et' ? 'Suletud' : 'Closed');
}

export function dateRange(from: string, to: string, lang: Lang): string {
  const [m1, d1, m2, d2] = [from, to].flatMap((x) => [Number(x.slice(5, 7)) - 1, Number(x.slice(8, 10))]);
  if (lang === 'et') return from === to ? `${d1}. ${MONTHS.et[m1]}` : m1 === m2 ? `${d1}.–${d2}. ${MONTHS.et[m1]}` : `${d1}. ${MONTHS.et[m1]} – ${d2}. ${MONTHS.et[m2]}`;
  return from === to ? `${d1} ${MONTHS.en[m1]}` : m1 === m2 ? `${d1}–${d2} ${MONTHS.en[m1]}` : `${d1} ${MONTHS.en[m1]} – ${d2} ${MONTHS.en[m2]}`;
}

/** Special dates coming up in the next three weeks, ready to print. */
export function notes(h: Hours, now: string, lang: Lang): string[] {
  const today = now.slice(0, 10);
  const far = addDays(today, 21);
  return h.specials
    .filter((s) => s.to >= today && s.from <= far)
    .sort((a, b) => a.from.localeCompare(b.from))
    .map((s) => {
      const label = s.label?.[lang];
      const what = s.closed || !s.open ? (lang === 'et' ? 'suletud' : 'closed') : `${s.open}–${s.close}`;
      return `${dateRange(s.from, s.to, lang)} ${what}${label ? ` (${label})` : ''}`;
    });
}

/** schema.org opening hours. */
export function hoursLd(h: Hours, now: string) {
  const T = 'OpeningHoursSpecification';
  const groups = new Map<string, string[]>();
  h.weekly.forEach((s, i) => { if (s) groups.set(s.join(), [...(groups.get(s.join()) ?? []), DAYS.en.on[i]]); });
  const special = h.specials.filter((s) => s.to >= now.slice(0, 10));
  return {
    openingHoursSpecification: [...groups].map(([k, dayOfWeek]) => ({ '@type': T, dayOfWeek, opens: k.split(',')[0], closes: k.split(',')[1] })),
    ...(special.length && { specialOpeningHoursSpecification: special.map((s) => ({ '@type': T, validFrom: s.from, validThrough: s.to, opens: s.closed ? '00:00' : s.open, closes: s.closed ? '00:00' : s.close })) }),
  };
}
