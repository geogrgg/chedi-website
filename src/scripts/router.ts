/**
 * From page to page without a reload, so that the music plays on and nothing turns white in between. The next
 * page is fetched whole and takes the place of this one. Every address also works on its own, and whatever
 * goes wrong, the browser simply opens the link the ordinary way.
 */
import { chosen, enter, here, keptDish, leave } from './place';
import { $$, leavePage, startPage } from './page';
const html = document.documentElement, OURS = /^\/(en\/|menuu\/|en\/menu\/|gruppidele\/|en\/groups\/|privaatsus\/|en\/privacy\/)?$/;
type Got = { doc: Document; url: string }; const ready = new Map<string, { at: number; page: Promise<Got> }>();
const loaded = new Set($$<HTMLScriptElement>('script[type=module][src]').map((s) => s.getAttribute('src')!)), scripts = (d: Document) => [...d.querySelectorAll('script[type=module][src]')].map((s) => s.getAttribute('src')!).filter((s) => !loaded.has(s));
export const get = (path: string): Promise<Got> => {
  const old = ready.get(path); if (old && Date.now() - old.at < 30000) return old.page;
  const page = fetch(path, { headers: { accept: 'text/html' }, signal: AbortSignal.timeout(8000) }).then(async (r) => { if (!r.ok || new URL(r.url).origin !== location.origin) throw new Error('not a page'); const doc = new DOMParser().parseFromString(await r.text(), 'text/html'); if (!doc.body.dataset.page) throw new Error('not a page'); return { doc, url: r.url }; });
  ready.set(path, { at: Date.now(), page }); page.catch(() => ready.delete(path)); return page;
};
const HEAD = 'title, meta[name=description], meta[name=robots], meta[property], link[rel=canonical], link[rel=alternate], script[type="application/ld+json"], style';
function put(doc: Document) {
  leavePage(); html.lang = doc.documentElement.lang; html.classList.remove('first', 'nav');
  document.head.querySelectorAll(HEAD).forEach((x) => x.remove()); document.head.append(...[...doc.head.querySelectorAll(HEAD)].map((x) => document.adoptNode(x)));
  document.body.replaceWith(document.adoptNode(doc.body));
}
const seen = (e: Element) => { const r = e.getBoundingClientRect(); return r.width > 0 && r.bottom > 40 && r.top < innerHeight - 40 && r.right > 0 && r.left < innerWidth; };
const name = (id: string) => { const e = id ? $$(`[data-plate="${CSS.escape(id)}"]`).find(seen) : undefined; e?.style.setProperty('view-transition-name', 'plate'); return e; };
let turn = 0;
/* While the next page is on its way the address, the title and every link still belong to this one. Only if it takes longer does a fine line under the navigation say so. */
let slow = 0; const waits = (v: boolean) => { clearTimeout(slow); if (v) slow = window.setTimeout(() => html.classList.add('going'), 180); else html.classList.remove('going'); };
addEventListener('pageshow', (e) => { if (e.persisted) waits(false); });
async function go(url: URL, returning: boolean, plate = '', drawn = false) {
  const me = ++turn; waits(true);
  try {
    const got = await get(url.pathname); if (me !== turn) return; waits(false); ready.delete(url.pathname); const extra = scripts(got.doc), real = new URL(got.url).pathname;
    /* One moment for everything: the address, the title, the page, the place on it and the focus change together. */
    const swap = () => { if (me !== turn) return; if (!returning) leave(url.href); if (real !== location.pathname) history.replaceState(history.state, '', real + url.search + url.hash); put(got.doc); scrollTo({ top: 0, behavior: 'instant' }); enter(returning); startPage(); extra.forEach((s) => { loaded.add(s); void import(/* @vite-ignore */ s); }); document.getElementById('sisu')?.focus({ preventScroll: true }); };
    if (!html.classList.contains('moves') || drawn || !document.startViewTransition) { swap(); return; }
    /* The same plate on both pages travels from one to the other. */
    const id = plate && got.doc.querySelector(`[data-plate="${CSS.escape(plate)}"]`) ? plate : '', a = name(id); let b: HTMLElement | undefined;
    const t = document.startViewTransition(() => { swap(); if (a) b = name(id); }); [t.ready, t.finished].forEach((p) => p.catch(() => {})); void t.finished.finally(() => b?.style.removeProperty('view-transition-name')).catch(() => {});
  } catch { if (me === turn) { waits(false); location.assign(url.href); } }
}
const name0 = (a: HTMLElement) => (a.dataset.dish && $$(`[data-plate="${CSS.escape(a.dataset.dish)}"]`).some(seen) ? a.dataset.dish : '');
const link = (e: Event) => { const a = (e.target as Element | null)?.closest?.<HTMLAnchorElement>('a[href]'); return a && !a.target && a.origin === location.origin && OURS.test(a.pathname) && a.pathname !== location.pathname ? a : null; };
let rest = 0;
document.addEventListener('pointerover', (e) => { clearTimeout(rest); const a = link(e); if (a) rest = window.setTimeout(() => { get(a.pathname).catch(() => {}); }, 70); }, { passive: true });
document.addEventListener('touchstart', (e) => { const a = link(e); if (a) get(a.pathname).catch(() => {}); }, { passive: true });
document.addEventListener('click', (e) => { const a = link(e); if (!a || e.defaultPrevented || e.button || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return; e.preventDefault(); void go(new URL(a.href), false, name0(a)); });
addEventListener('popstate', (e) => { if (location.pathname + location.search === here()) { turn++; waits(false); return; } if (!OURS.test(location.pathname)) { location.reload(); return; } leave(); const d = $$('[data-plate]').some(seen) ? keptDish() || chosen.dish : ''; void go(new URL(location.href), true, d, (e as PopStateEvent & { hasUAVisualTransition?: boolean }).hasUAVisualTransition); });
