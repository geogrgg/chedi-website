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
/* The sheet of lacquer lives outside the page, so it can pass while the page under it is exchanged. It rises when the guest goes on and falls on the way back. */
const sheet = document.createElement('div'); sheet.className = 'sheet'; sheet.setAttribute('aria-hidden', 'true'); sheet.innerHTML = '<i></i><i></i>'; let covered = false;
const at = (y: number) => `translate3d(0,${y}%,0)`, pass = (from: number, to: number, ms: number, easing: string) => { sheet.getAnimations().forEach((a) => a.cancel()); return sheet.animate([{ transform: at(from), visibility: 'visible' }, { transform: at(to), visibility: 'visible' }], { duration: ms, easing, fill: 'forwards' }).finished.catch(() => {}); };
const cover = async (back: boolean) => { if (covered) return; covered = true; if (!sheet.isConnected) html.append(sheet); sheet.style.pointerEvents = 'auto'; await pass(back ? -114 : 114, 0, 250, 'cubic-bezier(.45,.05,.35,1)'); };
const uncover = (back: boolean) => { covered = false; sheet.style.pointerEvents = 'none'; void pass(0, back ? 114 : -114, 400, 'cubic-bezier(.5,0,.2,1)').then(() => { if (!covered) sheet.getAnimations().forEach((a) => a.cancel()); }); };
addEventListener('pageshow', (e) => { if (e.persisted) { covered = false; sheet.getAnimations().forEach((a) => a.cancel()); sheet.style.pointerEvents = 'none'; } });
async function go(url: URL, returning: boolean, plate = '', drawn = false, words = false) {
  const me = ++turn;
  try {
    const still = !html.classList.contains('moves') || drawn, wait = get(url.pathname), soft = plate || words || still; const [got] = await Promise.all([wait, soft ? null : cover(returning)]); if (me !== turn) return; ready.delete(url.pathname); const extra = scripts(got.doc);
    if (new URL(got.url).pathname !== location.pathname) history.replaceState(history.state, '', new URL(got.url).pathname + url.search + url.hash);
    const swap = () => { put(got.doc); scrollTo({ top: 0, behavior: 'instant' }); enter(returning); startPage(); extra.forEach((s) => { loaded.add(s); void import(/* @vite-ignore */ s); }); document.getElementById('sisu')?.focus({ preventScroll: true }); };
    if (covered) { swap(); requestAnimationFrame(() => requestAnimationFrame(() => { if (me === turn) uncover(returning); })); return; }
    if (still || !document.startViewTransition) { swap(); return; }
    /* The same plate on both pages travels from one to the other. */
    const id = plate && got.doc.querySelector(`[data-plate="${CSS.escape(plate)}"]`) ? plate : '', a = name(id); let b: HTMLElement | undefined;
    const t = document.startViewTransition(() => { swap(); if (a) b = name(id); }); [t.ready, t.finished].forEach((p) => p.catch(() => {})); void t.finished.finally(() => b?.style.removeProperty('view-transition-name')).catch(() => {});
  } catch { if (me === turn) location.assign(url.href); }
}
const name0 = (a: HTMLElement) => (a.dataset.dish && $$(`[data-plate="${CSS.escape(a.dataset.dish)}"]`).some(seen) ? a.dataset.dish : '');
const link = (e: Event) => { const a = (e.target as Element | null)?.closest?.<HTMLAnchorElement>('a[href]'); return a && !a.target && a.origin === location.origin && OURS.test(a.pathname) && a.pathname !== location.pathname ? a : null; };
let rest = 0;
document.addEventListener('pointerover', (e) => { clearTimeout(rest); const a = link(e); if (a) rest = window.setTimeout(() => { get(a.pathname).catch(() => {}); }, 70); }, { passive: true });
document.addEventListener('touchstart', (e) => { const a = link(e); if (a) get(a.pathname).catch(() => {}); }, { passive: true });
document.addEventListener('click', (e) => { const a = link(e); if (!a || e.defaultPrevented || e.button || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return; e.preventDefault(); leave(a.href); void go(new URL(a.href), false, name0(a), false, a.dataset.lang !== undefined); });
addEventListener('popstate', (e) => { if (location.pathname + location.search === here()) { turn++; if (covered) uncover(true); return; } if (!OURS.test(location.pathname)) { location.reload(); return; } leave(); const d = $$('[data-plate]').some(seen) ? keptDish() || chosen.dish : ''; void go(new URL(location.href), true, d, (e as PopStateEvent & { hasUAVisualTransition?: boolean }).hasUAVisualTransition); });
