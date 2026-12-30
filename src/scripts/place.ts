/**
 * Where the guest is. Every step in the history has a key; the scroll position and the dish on the table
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
export const topOf = (e: HTMLElement) => { const walk = e.closest<HTMLElement>('[data-walk],[data-hall]'); if (walk && document.documentElement.classList.contains('moves')) { const r = walk.getBoundingClientRect(); return r.top + scrollY + (r.height - walk.firstElementChild!.clientHeight) * Number(e.dataset.at ?? 1); } return e.getBoundingClientRect().top + scrollY - (parseFloat(getComputedStyle(e).scrollMarginTop) || 0); };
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
  mark(); if (!settle) return;
  const again = () => { if (!own && me === visit) settle(); };
  again(); requestAnimationFrame(again); void document.fonts.ready.then(again); if (document.readyState !== 'complete') addEventListener('load', () => requestAnimationFrame(again), { once: true });
}
['wheel', 'touchstart', 'keydown', 'pointerdown'].forEach((e) => addEventListener(e, () => { own = true; }, { passive: true }));
addEventListener('scroll', () => { clearTimeout(timer); timer = window.setTimeout(save, 140); }, { passive: true }); addEventListener('pagehide', save); document.addEventListener('visibilitychange', () => { if (document.hidden) save(); });
history.scrollRestoration = 'manual';
enter(((performance.getEntriesByType('navigation')[0] as PerformanceNavigationTiming | undefined)?.type ?? 'navigate') !== 'navigate');

/** Links within the page are real steps, so Back returns from them. */
document.addEventListener('click', (e) => {
  const a = (e.target as Element).closest<HTMLAnchorElement>('a[href]'); if (!a || e.defaultPrevented || e.button || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return; save();
  if (a.dataset.lang !== undefined) { put('chedi-language', { ...spot(), at: Date.now() }); return; }
  if (a.origin !== location.origin || a.pathname !== location.pathname || !a.hash) return; const t = named(a.hash); if (!t) return;
  e.preventDefault(); if (a.hash !== location.hash) { key = fresh(); history.pushState({ chedi: key }, '', clean + a.hash); }
  /* Near places are scrolled to. A far one is simply there after a short change of light: nobody has to travel through everything that lies between. */
  const me = ++aim, y = topOf(t), still = !document.documentElement.classList.contains('moves'), far = Math.abs(y - scrollY) > innerHeight * 1.4;
  if (far && !still && !a.closest('dialog') && document.startViewTransition) { const v = document.startViewTransition(() => { if (me === aim) jump(topOf(t)); }); [v.ready, v.finished].forEach((p) => p.catch(() => {})); } else scrollTo({ top: Math.round(y), behavior: far || still || a.closest('dialog') ? 'instant' : 'smooth' }); if (!t.hasAttribute('tabindex')) t.setAttribute('tabindex', '-1'); t.focus({ preventScroll: true });
});
addEventListener('popstate', () => { if (location.pathname + location.search !== clean) return; away = false; key = keyOf(history.state); const s = take<Spot>(`chedi-at:${key}`), t = named(location.hash); if (s) back(s); else jump(t ? topOf(t) : 0); if (!key) mark(); });
