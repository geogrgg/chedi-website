import { tallinn } from '../data/hours'; import { sign } from '../data/hours-text'; import type { Hours, Lang } from '../data/hours';
import './count';
/* Everything here adds to a page that already reads and works without it. */
const root = document.documentElement, lang = root.lang as Lang;
export const calm = matchMedia('(prefers-reduced-motion: reduce)');
const $ = <T extends Element = HTMLElement>(s: string, r: ParentNode = document) => r.querySelector<T>(s);
const $$ = <T extends Element = HTMLElement>(s: string, r: ParentNode = document) => [...r.querySelectorAll<T>(s)];
/** Calls back when an element comes into view or leaves it. */
const seen = (el: Element, f: (on: boolean) => void, rootMargin = '0px') => { const io = new IntersectionObserver((es) => f(es.at(-1)!.isIntersecting), { rootMargin }); io.observe(el); return io; };

/* ---------- Open or closed, in Tallinn time ---------- */
{
  const spots = $$('[data-status]'), { hours, askByPhone } = JSON.parse(document.body.dataset.hours!) as { hours: Hours; askByPhone: string[] };
  const say = () => { const s = sign(hours, askByPhone, tallinn(), lang); spots.forEach((e) => { if (e.textContent !== s) e.textContent = s; }); };
  say(); setInterval(() => { if (!document.hidden) say(); }, 30_000); document.addEventListener('visibilitychange', () => { if (!document.hidden) say(); });
}

/* ---------- The bar and the phone menu ---------- */
{
  const bar = $('[data-bar]')!, hero = $('[data-hero]'), panel = $<HTMLDialogElement>('[data-panel]')!, burger = $('[data-burger]')!;
  if (hero) seen(hero, (on) => bar.classList.toggle('past', !on), `-${Math.round(innerHeight * .22)}px 0px 0px`);
  const close = () => panel.close();
  const open = () => { panel.showModal(); root.style.overflow = 'hidden'; };
  burger.addEventListener('click', (e) => { e.preventDefault(); open(); }); burger.addEventListener('keydown', (e) => { if (e.key === ' ') { e.preventDefault(); open(); } });
  $('[data-close]', panel)!.addEventListener('click', close); panel.addEventListener('close', () => { root.style.overflow = ''; });
  panel.addEventListener('click', (e) => { if ((e.target as Element).closest('a')) close(); });
  matchMedia('(min-width: 901px)').addEventListener('change', (e) => { if (e.matches && panel.open) close(); });
}

/* ---------- The opening film: loaded once the page is ready, played only while it is in view ---------- */
{
  const v = $<HTMLVideoElement>('[data-film]'), stop = $('[data-stop]');
  if (v && stop) {
    const phone = matchMedia(v.dataset.phone!), net = (navigator as Navigator & { connection?: { saveData?: boolean; effectiveType?: string } }).connection;
    let wanted = !calm.matches && !net?.saveData && !/2g/.test(net?.effectiveType ?? ''), inView = true;
    const load = () => { if (v.querySelector('source')) return; const n = phone.matches ? v.dataset.filmPhone! : v.dataset.film!; for (const [f, t] of [[`${n}-av1.mp4`, 'video/mp4; codecs="av01.0.08M.08"'], [`${n}.mp4`, 'video/mp4; codecs="avc1.640028"']]) { const s = document.createElement('source'); s.src = f; s.type = t; v.append(s); } v.load(); };
    const mark = () => { stop.hidden = false; stop.classList.toggle('off', !wanted); stop.setAttribute('aria-label', wanted ? stop.dataset.pause! : stop.dataset.play!); };
    const run = () => { if (wanted && inView && !document.hidden) { load(); v.play().catch(() => { wanted = false; mark(); }); } else v.pause(); };
    v.addEventListener('playing', () => v.classList.add('on')); stop.addEventListener('click', () => { wanted = !wanted; mark(); run(); });
    phone.addEventListener('change', () => { v.replaceChildren(); v.classList.remove('on'); run(); });
    const start = () => { mark(); run(); seen(v, (on) => { inView = on; run(); }); document.addEventListener('visibilitychange', run); };
    if (document.readyState === 'complete') start(); else addEventListener('load', () => setTimeout(start, 200), { once: true });
  }
  const c = $<HTMLCanvasElement>('[data-petals]');
  if (c && !calm.matches) addEventListener('load', () => setTimeout(() => { void import('./petals').then((m) => m.petals(c)); }, 1500), { once: true });
}

/* ---------- The turning table ---------- */
{
  const box = $('[data-turn]');
  if (box) {
    const disc = $('[data-disc]', box)!, stage = $('[data-stage]', box)!, dishes = $$('[data-dish]', box), names = $$('[data-name]', box), dots = $$('[data-dot]', box), n = dishes.length, a = 360 / n; let k = 0, cur = 0;
    const put = (deg: number) => disc.style.setProperty('--turn', `${deg}deg`);
    const go = (to: number) => { k = to; cur = ((to % n) + n) % n; put(k * a); [dishes, names].forEach((l) => l.forEach((e, i) => e.classList.toggle('on', i === cur))); dots.forEach((e, i) => (i === cur ? e.setAttribute('aria-current', 'true') : e.removeAttribute('aria-current'))); };
    const near = (i: number) => { let d = (((i - cur) % n) + n) % n; if (d > n / 2) d -= n; go(k + d); };
    $$('[data-step]', box).forEach((b) => b.addEventListener('click', () => go(k + Number(b.dataset.step)))); dots.forEach((b, i) => b.addEventListener('click', () => near(i)));
    $('[data-keys]', box)!.addEventListener('keydown', (e) => { const d = e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? -1 : 0; if (d) { e.preventDefault(); go(k + d); if ((document.activeElement as HTMLElement)?.dataset.dot) dots[cur].focus(); } });
    /* By hand: the table follows the finger or the mouse and settles on the nearest dish. */
    let from: { x: number; y: number; a: number; t: number } | null = null, moved = 0; const wide = matchMedia('(min-width: 901px)');
    const angle = (e: PointerEvent) => { const r = disc.getBoundingClientRect(); return (Math.atan2(e.clientY - r.top - r.height / 2, e.clientX - r.left - r.width / 2) * 180) / Math.PI; };
    stage.addEventListener('pointerdown', (e) => { if (e.button) return; from = { x: e.clientX, y: e.clientY, a: angle(e), t: 0 }; moved = 0; });
    stage.addEventListener('pointermove', (e) => { if (!from) return; const far = Math.hypot(e.clientX - from.x, e.clientY - from.y); if (!moved && far < 6) return; if (!moved) { disc.setPointerCapture(e.pointerId); disc.classList.add('held'); } moved = far; let d = angle(e) - from.a; if (d > 180) d -= 360; if (d < -180) d += 360; from.t = d; put(k * a - d); });
    const end = (e: PointerEvent) => { if (!from) return; const { t } = from; from = null; disc.classList.remove('held'); if (moved) go(k - (Math.abs(t) > a * .18 ? Math.sign(t) * Math.max(1, Math.round(Math.abs(t) / a)) : 0)); else if (e.type === 'pointerup') { const d = document.elementsFromPoint(e.clientX, e.clientY).map((x) => x.closest<HTMLElement>('[data-dish]')).find(Boolean); if (d) near(Number(d.dataset.dish)); } };
    stage.addEventListener('pointerup', end); stage.addEventListener('pointercancel', end); void wide;
  }
}

/* ---------- The menu: which part is being read ---------- */
{
  const nav = $('[data-cats]');
  if (nav) {
    const links = $$<HTMLAnchorElement>('[data-cat]', nav), open = $('[data-cat-open]', nav)!, now = $('[data-cat-now]', nav)!, wrap = open.parentElement!, langs = $$<HTMLAnchorElement>('[data-lang]'), secs = $$('[data-group]'); let cur = '', later = 0;
    const show = (on: boolean) => { wrap.classList.toggle('open', on); open.setAttribute('aria-expanded', String(on)); };
    const mark = (id: string, address = true) => { if (id === cur) return; cur = id; links.forEach((l) => { const on = l.dataset.cat === id; if (on) { l.setAttribute('aria-current', 'true'); now.textContent = l.textContent; } else l.removeAttribute('aria-current'); }); langs.forEach((l) => { l.hash = id; }); clearTimeout(later); if (address) later = window.setTimeout(() => history.replaceState(history.state, '', `#${cur}`), 350); };
    const at = () => { const line = innerHeight * .4; let id = secs[0].id; for (const s of secs) if (s.getBoundingClientRect().top <= line) id = s.id; if (innerHeight + scrollY >= document.body.scrollHeight - 4) id = secs.at(-1)!.id; return id; };
    /* The address follows the reading, so that a refresh or the other language opens the same part. A link to one dish keeps its own address until the guest moves on. */
    let touched = false; ['wheel', 'touchmove', 'keydown', 'pointerdown'].forEach((e) => addEventListener(e, () => { touched = true; }, { passive: true, once: true }));
    const io = new IntersectionObserver(() => mark(at(), touched && (scrollY > 80 || !!location.hash)), { rootMargin: '-40% 0px -59% 0px' }); secs.forEach((s) => io.observe(s)); mark(at(), false);
    open.addEventListener('click', () => show(!wrap.classList.contains('open'))); links.forEach((l) => l.addEventListener('click', () => show(false)));
    document.addEventListener('click', (e) => { if (!nav.contains(e.target as Node)) show(false); }); nav.addEventListener('keydown', (e) => { if (e.key === 'Escape' && wrap.classList.contains('open')) { show(false); open.focus(); } });
  }
}

/* ---------- Old addresses from the earlier website ---------- */
{
  const old: Record<string, string> = { '#menu': lang === 'et' ? '/menuu/' : '/en/menu/', '#gallery': '#restoran', '#saal': '#restoran', '#book': '#kontakt', '#contact': '#kontakt', '#asukoht': '#kontakt', '#laud': '#kontakt' };
  const to = document.body.dataset.page === 'home' ? old[location.hash] : undefined; if (to) location.replace(to);
}

/* ---------- Heavier parts, fetched when they are needed ---------- */
{ const m = $('[data-map]'); if (m) { const io = seen(m, (on) => { if (on) { io.disconnect(); void import('./plan').then((x) => x.plan(m)); } }, '900px'); } }
{ const f = $<HTMLFormElement>('[data-enquiry]'); if (f) void import('./enquiry').then((x) => x.enquiry(f)); }
