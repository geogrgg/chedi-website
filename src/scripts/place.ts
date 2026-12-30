/**
 * Where the guest is, and what the address says about it. While somebody reads on, the address quietly follows the chapter, so that a copied link opens the same place; that never moves the page
 * and never adds a step to the history. A link that is pressed is a real step. Every step in the history has a key; the scroll position and the dish on the table
 * are kept under it, so Back returns to the same dish and the same place. A change of language lands on the same words.
 */
import { $$ } from './page';
type Spot = { y: number; w: number; id: string; off: number; dish: string };
const put = (k: string, v: unknown) => { try { sessionStorage.setItem(k, JSON.stringify(v)); } catch { /* storage switched off */ } };
const take = <T>(k: string): T | null => { try { return JSON.parse(sessionStorage.getItem(k) ?? 'null') as T; } catch { return null; } };
const fresh = () => Math.random().toString(36).slice(2, 10), keyOf = (s: unknown) => (s as { chedi?: string } | null)?.chedi ?? '';
let key = keyOf(history.state), away = false, own = false, visit = 0, timer = 0, clean = location.pathname + location.search;
/** The dish that faces the guest. It outlives the page. */
export const chosen = { dish: '' };
let aim = 0;
const jump = (y: number) => scrollTo({ top: Math.max(0, Math.round(y)), behavior: 'instant' });
const named = (hash: string) => { try { return hash.length > 1 ? document.getElementById(decodeURIComponent(hash.slice(1))) : null; } catch { return null; } };
/** Where a section starts to make sense: the table at the end of the walk towards it, the dining room once the doors are behind the guest. */
export const topOf = (e: HTMLElement) => { const walk = e.closest<HTMLElement>('[data-walk],[data-hall],[data-spread]'); if (walk && document.documentElement.classList.contains('moves')) { const r = walk.getBoundingClientRect(); return r.top + scrollY + (r.height - walk.firstElementChild!.clientHeight) * Number(e.dataset.at ?? 1); } return e.getBoundingClientRect().top + scrollY - (parseFloat(getComputedStyle(e).scrollMarginTop) || 0); };
/**
 * The chapters of this page, in order, each with the place on the page where it begins to be read. The opening, the table, the dining room and the last table share a held screen
 * with what comes before them, so their beginning is counted from the scroll, not from where a layer happens to be drawn.
 */
let hold = '', told = '';
const reading = () => innerHeight * .34;
const starts = () => $$('[data-spot]').filter((e) => e.id && !e.matches('li')).map((e) => { const walk = e.closest<HTMLElement>('[data-walk]'); const y = walk && e !== walk && document.documentElement.classList.contains('moves') ? topOf(e) - innerHeight * .12 : e.getBoundingClientRect().top + scrollY - reading(); return { id: e.id, y }; }).concat($$('#laud').filter((e) => !e.matches('[data-spot]')).map((e) => ({ id: e.id, y: topOf(e) - innerHeight * .12 }))).sort((a, b) => a.y - b.y);
/** What is being read now. At the very top there is nothing to add to the address of the page. */
export const rule: { chapter: (() => string) | null } = { chapter: null };
const now = () => { if (scrollY < innerHeight * .2) return ''; if (rule.chapter) return rule.chapter(); const all = starts(), at = all.filter((s) => s.y <= scrollY).at(-1); if (!at || at.id === all[0]?.id) return ''; return at.id; };
const shown = (id: string) => { const e = document.getElementById(id); if (!e) return false; if (e.matches('li')) { const r = e.getBoundingClientRect(); return r.bottom > 60 && r.top < innerHeight * .8; } return now() === id; };
/** The one place that says which chapter it is: the address, and the mark in the navigation. */
const tell = (id: string) => {
  if (id !== told) { told = id; $$<HTMLAnchorElement>('.bar nav a, dialog nav a').forEach((a) => { if (a.pathname !== location.pathname || !a.hash) return; if (a.hash === `#${id}`) a.setAttribute('aria-current', 'location'); else a.removeAttribute('aria-current'); }); }
  const h = id ? `#${id}` : ''; if (location.hash !== h) mark(h);
};
const follow = () => { if (away) return; if (hold) { if (shown(hold)) return; hold = ''; } tell(now()); };
const spot = (): Spot => { const line = innerHeight * .4, e = $$('[data-spot]').filter((x) => x.getBoundingClientRect().top <= line).at(-1); return { y: scrollY, w: innerWidth, id: e?.id ?? '', off: e ? e.getBoundingClientRect().top : 0, dish: chosen.dish }; };
const back = (s: Spot) => { const e = document.getElementById(s.id); if (s.w === innerWidth || !e) jump(s.y); else jump(e.getBoundingClientRect().top + scrollY - s.off); };
const mark = (hash = location.hash) => { key ||= fresh(); history.replaceState({ ...history.state, chedi: key }, '', clean + hash); };
export const save = () => { if (!away) put(`chedi-at:${key}`, spot()); };
export const here = () => clean;
export const leave = (push?: string) => { save(); clearTimeout(timer); away = true; if (push) { key = fresh(); history.pushState({ chedi: key }, '', push); } };
/** The dish kept for the step in the history the browser now stands on. */
export const keptDish = () => take<Spot>(`chedi-at:${keyOf(history.state)}`)?.dish ?? '';

/** A page has appeared. First what belongs on screen: a kept place, the same words in the other language, a shared link, or the top. */
export function enter(returning: boolean) {
  const me = ++visit; away = false; own = false; clearTimeout(timer); clean = location.pathname + location.search; key = keyOf(history.state);
  const old = key && returning ? take<Spot>(`chedi-at:${key}`) : null, moved = take<Spot & { at: number }>('chedi-language'); try { sessionStorage.removeItem('chedi-language'); } catch { /* storage switched off */ }
  const same = moved && Date.now() - moved.at < 15000 ? moved : null, goal = named(location.hash); if (old?.dish) chosen.dish = old.dish;
  const settle = same ? () => { const e = document.getElementById(same.id); if (e) jump(e.getBoundingClientRect().top + scrollY - same.off); else jump(same.y); } : old ? () => back(old) : goal ? () => jump(topOf(goal)) : null;
  hold = goal ? location.hash.slice(1) : ''; told = ''; mark(); if (!settle) { tell(''); return; }
  const again = () => { if (!own && me === visit) settle(); };
  again(); requestAnimationFrame(again); void document.fonts.ready.then(again); if (document.readyState !== 'complete') addEventListener('load', () => requestAnimationFrame(again), { once: true });
}
['wheel', 'touchstart', 'keydown', 'pointerdown'].forEach((e) => addEventListener(e, () => { own = true; }, { passive: true }));
let calm = 0;
addEventListener('scroll', () => { clearTimeout(timer); timer = window.setTimeout(save, 140); clearTimeout(calm); calm = window.setTimeout(follow, 160); }, { passive: true }); addEventListener('pagehide', save); document.addEventListener('visibilitychange', () => { if (document.hidden) save(); });
history.scrollRestoration = 'manual';
enter(((performance.getEntriesByType('navigation')[0] as PerformanceNavigationTiming | undefined)?.type ?? 'navigate') !== 'navigate');

/** Links within the page are real steps, so Back returns from them. */
document.addEventListener('click', (e) => {
  const a = (e.target as Element).closest<HTMLAnchorElement>('a[href]'); if (!a || e.defaultPrevented || e.button || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return; save();
  if (a.dataset.lang !== undefined) {
    /* The language that is chosen here stays chosen, and the other language opens at the same chapter or the same dish. */
    try { localStorage.setItem('chedi-lang', a.dataset.lang); } catch { /* storage switched off */ } a.hash = location.hash; if (a.pathname === location.pathname) { e.preventDefault(); return; }
    put('chedi-language', { ...spot(), at: Date.now() }); return;
  }
  if (a.origin !== location.origin || a.pathname !== location.pathname || !a.hash) return; const t = named(a.hash); if (!t) return;
  e.preventDefault(); hold = decodeURIComponent(a.hash.slice(1)); if (a.hash !== location.hash) { key = fresh(); history.pushState({ chedi: key }, '', clean + a.hash); }
  /* Near places are scrolled to. A far one is simply there after a short change of light: nobody has to travel through everything that lies between. */
  const me = ++aim, y = topOf(t), still = !document.documentElement.classList.contains('moves'), far = Math.abs(y - scrollY) > innerHeight * 1.4;
  if (far && !still && !a.closest('dialog') && document.startViewTransition) { const v = document.startViewTransition(() => { if (me === aim) jump(topOf(t)); }); [v.ready, v.finished].forEach((p) => p.catch(() => {})); } else scrollTo({ top: Math.round(y), behavior: far || still || a.closest('dialog') ? 'instant' : 'smooth' }); if (!t.hasAttribute('tabindex')) t.setAttribute('tabindex', '-1'); t.focus({ preventScroll: true });
});
addEventListener('popstate', () => { if (location.pathname + location.search !== clean) return; away = false; key = keyOf(history.state); const s = take<Spot>(`chedi-at:${key}`), t = named(location.hash); hold = t ? location.hash.slice(1) : ''; if (s) back(s); else jump(t ? topOf(t) : 0); if (!key) mark(); });
