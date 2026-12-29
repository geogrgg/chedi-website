import { tallinn } from '../data/hours'; import { sign } from '../data/hours-text'; import type { Hours, Lang } from '../data/hours';
import './count';
/* Everything here adds to a page that already reads and works without it. */
const root = document.documentElement, lang = root.lang as Lang, calm = matchMedia('(prefers-reduced-motion: reduce)'), clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const $ = <T extends Element = HTMLElement>(s: string, r: ParentNode = document) => r.querySelector<T>(s);
const $$ = <T extends Element = HTMLElement>(s: string, r: ParentNode = document) => [...r.querySelectorAll<T>(s)];
/** Calls back when an element comes into view or leaves it. */
const seen = (el: Element, f: (on: boolean) => void, rootMargin = '0px') => { const io = new IntersectionObserver((es) => f(es.at(-1)!.isIntersecting), { rootMargin }); io.observe(el); return io; };
/** Everything that follows the scroll shares one clock, and only what is near the screen is moved. */
const moves: { el: Element; f: (r: DOMRect, h: number) => void }[] = []; let queued = false;
const frame = () => { queued = false; const h = innerHeight; for (const m of moves) { const r = m.el.getBoundingClientRect(); if (r.top < h * 1.3 && r.bottom > -h * .3) m.f(r, h); } };
const ask = () => { if (!queued) { queued = true; requestAnimationFrame(frame); } }; addEventListener('scroll', ask, { passive: true }); addEventListener('resize', ask);
const follow = (el: Element, f: (r: DOMRect, h: number) => void) => { moves.push({ el, f }); ask(); };
type Petals = typeof import('./petals'); let petals: Petals | undefined;

/* ---------- The doors: they close, the page changes, they open ---------- */
{
  const KEY = 'chedi-uks', note = (v: string) => { try { sessionStorage.setItem(KEY, v); } catch { /* the doors only open then */ } };
  const open = () => { root.classList.remove('still'); void root.offsetWidth; root.classList.remove('shut'); petals?.blow(.7); };
  if (root.classList.contains('shut')) { const img = $<HTMLImageElement>('.seal img'); const ready = Promise.all([document.fonts.ready, img?.decode().catch(() => {}), new Promise((ok) => setTimeout(ok, root.dataset.first ? 480 : 90))]); void Promise.race([ready, new Promise((ok) => setTimeout(ok, 1100))]).then(() => requestAnimationFrame(() => requestAnimationFrame(open))); }
  /* Back from the browser's own memory the page may still stand behind closed doors. */
  addEventListener('pageshow', (e) => { if (e.persisted) { note('lahti'); open(); } });
  let busy = false; const fetched = new Set<string>();
  const ahead = (e: Event) => { const a = (e.target as Element).closest?.<HTMLAnchorElement>('a[data-doors]'); if (!a) return; const u = new URL(a.href); if (u.pathname === location.pathname || fetched.has(u.pathname)) return; fetched.add(u.pathname); const l = document.createElement('link'); l.rel = 'prefetch'; l.href = u.pathname; document.head.append(l); };
  document.addEventListener('pointerover', ahead, { passive: true }); document.addEventListener('touchstart', ahead, { passive: true });
  document.addEventListener('click', (e) => {
    const a = (e.target as Element).closest<HTMLAnchorElement>('a[data-doors]'); if (!a || e.defaultPrevented || e.button || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || calm.matches) return;
    const u = new URL(a.href), same = u.pathname === location.pathname; e.preventDefault(); if (busy) return; busy = true; root.classList.add('shut'); petals?.blow(1);
    setTimeout(() => { if (!same) { note('kinni'); location.assign(u.href); setTimeout(() => { busy = false; open(); }, 4000); return; }
      const to = u.hash.length > 1 ? document.getElementById(u.hash.slice(1)) : null; if (u.hash !== location.hash) history.pushState(null, '', u.hash || u.pathname); if (to) to.scrollIntoView({ behavior: 'instant' }); else scrollTo({ top: 0, behavior: 'instant' });
      const pic = to && $<HTMLImageElement>('img', to); if (pic) pic.loading = 'eager'; void Promise.race([Promise.all([pic?.decode().catch(() => {}), new Promise((ok) => setTimeout(ok, 170))]), new Promise((ok) => setTimeout(ok, 700))]).then(() => { busy = false; open(); }); }, 560);
  });
}

/* ---------- Things that come in when they are reached ---------- */
{
  const io = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { e.target.classList.add('seen'); io.unobserve(e.target); } }), { rootMargin: '0px 0px -10% 0px' }); $$('[data-in],[data-oks],[data-ban]').forEach((e) => io.observe(e));
  const words = $('[data-words]'); if (words) { const w = $$('span', words); if (calm.matches) w.forEach((x) => x.classList.add('on')); else follow(words, (r, h) => { const p = (h * .84 - r.top) / (h * .4 + r.height * .4); w.forEach((x, i) => x.classList.toggle('on', p > (i + .4) / w.length)); }); }
  /* The lattice window of the kitchen folds open with the scroll. */
  const win = $('[data-win]'); if (win) { if (calm.matches) win.style.setProperty('--o', '1'); else { win.style.setProperty('--o', '0'); follow(win, (r, h) => { const k = clamp((h * .82 - r.top) / (h * .62)); win.style.setProperty('--o', (k * k * (3 - 2 * k)).toFixed(4)); }); } }
  /* Short films play only while they are on the screen. */
  $$<HTMLVideoElement>('video[data-clip]').forEach((v) => { const io = seen(v, (on) => { if (on) { io.disconnect(); v.poster = v.dataset.still!; } }, '900px'); seen(v, (on) => { if (on && !calm.matches) { if (!v.src) v.src = v.dataset.clip!; v.play().catch(() => {}); } else v.pause(); }, '120px'); });
}

/* ---------- The folding screen ---------- */
{
  const s = $('[data-screen]');
  if (s) {
    const ps = $$('.pan', s), marks = $$('[data-mark]'), m = (ps.length - 1) / 2, small = matchMedia('(max-width: 900px)');
    const put = (r: DOMRect, h: number) => {
      const k = calm.matches ? 1 : clamp((h * .98 - r.top) / (h * .74)), e = 1 - (1 - k) ** 2.2, w = ps[0].offsetWidth;
      if (small.matches) { const mid = s.scrollLeft + s.clientWidth / 2; let near = 0, best = 1e9; ps.forEach((p, i) => { const c = p.offsetLeft + w / 2, d = clamp((c - mid) / w, -1.6, 1.6), sg = i % 2 ? -1 : 1, a = sg * Math.min(1, Math.abs(d)) * 40 + sg * (1 - e) * 52; if (Math.abs(c - mid) < best) { best = Math.abs(c - mid); near = i; } p.style.transform = calm.matches ? 'none' : `perspective(1000px) translateX(${(-d * (1 - Math.cos((Math.abs(a) * Math.PI) / 180)) * w * .55).toFixed(1)}px) rotateY(${a.toFixed(2)}deg)`; p.style.setProperty('--dim', String((Math.min(1, Math.abs(d)) * (sg > 0 ? .3 : .5)).toFixed(3))); }); marks.forEach((x, i) => x.classList.toggle('on', i === near)); return; }
      const a = 76 - 60 * e, rad = (a * Math.PI) / 180; ps.forEach((p, i) => { const sg = i % 2 ? -1 : 1; p.style.transform = `translate3d(${((i - m) * w * Math.cos(rad)).toFixed(2)}px,0,0) rotateY(${(sg * a).toFixed(2)}deg)`; p.style.setProperty('--dim', String(((sg > 0 ? .1 : .42) * (a / 40)).toFixed(3))); });
    };
    follow(s, put); const again = () => put(s.getBoundingClientRect(), innerHeight); let q = false; s.addEventListener('scroll', () => { if (!q) { q = true; requestAnimationFrame(() => { q = false; again(); }); } }, { passive: true }); small.addEventListener('change', () => { ps.forEach((p) => { p.style.transform = ''; }); again(); });
  }
}

/* ---------- The six banners of the menu: one is open, the pointer or a tap opens another ---------- */
$$('[data-ban]').forEach((b) => {
  const li = $$('li', b), open = (i: number) => li.forEach((e, n) => e.classList.toggle('on', n === i)); let by = '';
  li.forEach((e, i) => { const a = $<HTMLAnchorElement>('a', e)!; e.addEventListener('pointerenter', (p) => { if (p.pointerType === 'mouse') open(i); }); a.addEventListener('focus', () => { if (a.matches(':focus-visible')) open(i); }); a.addEventListener('pointerdown', (p) => { by = p.pointerType; });
    /* With a finger the first tap opens a banner and the second goes to that part of the menu. */
    a.addEventListener('click', (c) => { if (by === 'touch' && !e.classList.contains('on')) { c.preventDefault(); open(i); } by = ''; }); });
});

/* ---------- The address for groups can be copied ---------- */
{ const b = $<HTMLButtonElement>('[data-copy]'), say = $('[data-copy-say]'); if (b && say) { const was = b.textContent!; b.addEventListener('click', async () => { let ok = false; try { await navigator.clipboard.writeText(b.dataset.copy!); ok = true; } catch { /* said below */ } b.textContent = say.textContent = ok ? b.dataset.done! : b.dataset.failed!; setTimeout(() => { b.textContent = was; say.textContent = ''; }, 2600); }); } }

/* ---------- Open or closed, in Tallinn time ---------- */
{
  const spots = $$('[data-status]'), { hours, askByPhone } = JSON.parse(document.body.dataset.hours!) as { hours: Hours; askByPhone: string[] };
  const say = () => { const s = sign(hours, askByPhone, tallinn(), lang); spots.forEach((e) => { if (e.textContent !== s) e.textContent = s; }); };
  say(); setInterval(() => { if (!document.hidden) say(); }, 30_000); document.addEventListener('visibilitychange', () => { if (!document.hidden) say(); });
}

/* ---------- The bar, the hanging sign and the phone menu ---------- */
{
  const bar = $('[data-bar]')!, hero = $('[data-hero]'), panel = $<HTMLDialogElement>('[data-panel]')!, burger = $('[data-burger]')!, plate = $('[data-sign]')!;
  if (hero) seen(hero, (on) => bar.classList.toggle('past', !on), `-${Math.round(innerHeight * .3)}px 0px 0px`);
  /* The sign hangs on two short chains: scrolling makes it swing, and it settles again. */
  if (!calm.matches) { let a = 0, v = 0, y = scrollY, on = false, t0 = 0; const swing = (t: number) => { const dt = Math.min(.032, (t - t0) / 1000 || .016); t0 = t; v += (-a * 46 - v * 2.6) * dt; a = clamp(a + v * dt, -9, 9); plate.style.rotate = `${a.toFixed(3)}deg`; if (Math.abs(a) + Math.abs(v) > .04) requestAnimationFrame(swing); else { on = false; plate.style.rotate = ''; } }; addEventListener('scroll', () => { const d = scrollY - y; y = scrollY; v += clamp(d, -60, 60) * .34; if (!on) { on = true; t0 = performance.now(); requestAnimationFrame(swing); } }, { passive: true }); }
  let late = 0; const close = (now = false) => { if (!panel.open) return; if (now || calm.matches) { panel.close(); return; } panel.classList.add('away'); clearTimeout(late); late = window.setTimeout(() => panel.close(), 330); };
  const open = () => { clearTimeout(late); panel.classList.remove('away'); panel.showModal(); root.style.overflow = 'hidden'; $('[data-oks]', panel)?.classList.add('seen'); };
  burger.addEventListener('click', (e) => { e.preventDefault(); open(); }); burger.addEventListener('keydown', (e) => { if (e.key === ' ') { e.preventDefault(); open(); } });
  $('[data-close]', panel)!.addEventListener('click', () => close()); panel.addEventListener('cancel', (e) => { e.preventDefault(); close(); }); panel.addEventListener('close', () => { root.style.overflow = ''; panel.classList.remove('away'); });
  /* A link inside closes the menu once the doors have covered it. */
  panel.addEventListener('click', (e) => { const a = (e.target as Element).closest('a'); if (a) { if (a.matches('[data-doors]') && !calm.matches) setTimeout(() => close(true), 540); else close(); } });
  matchMedia('(min-width: 901px)').addEventListener('change', (e) => { if (e.matches) close(true); });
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
  /* Falling petals, once the page itself is ready */
  const c = $<HTMLCanvasElement>('#petals');
  if (c && !calm.matches) { const go = () => setTimeout(() => { void import('./petals').then((m) => { petals = m; m.start(c); }); }, root.dataset.first ? 500 : 120); if (document.readyState === 'complete') go(); else addEventListener('load', go, { once: true });
    document.addEventListener('pointerdown', (e) => { const b = (e.target as Element).closest('.btn'); if (b) { const r = b.getBoundingClientRect(); petals?.burst(e.clientX, r.top + 6); } }, { passive: true }); }
}

/* ---------- The turning table ---------- */
{
  const box = $('[data-turn]');
  if (box) {
    const disc = $('[data-disc]', box)!, stage = $('[data-stage]', box)!, dishes = $$('[data-dish]', box), names = $$('[data-name]', box), dots = $$('[data-dot]', box), n = dishes.length, a = 360 / n; let k = 0, cur = 0;
    /* It comes to rest in front of the guest when it is reached. */
    if (calm.matches) box.classList.remove('away'); else { const io = seen(box, (on) => { if (on) { io.disconnect(); box.classList.add('in'); requestAnimationFrame(() => requestAnimationFrame(() => box.classList.remove('away'))); setTimeout(() => box.classList.remove('in'), 2400); } }, '-32% 0px'); }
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
    const edge = document.createElement('i'); nav.before(edge); const line = $('[data-bar]')!.offsetHeight + 30, stick = () => nav.classList.toggle('stuck', edge.getBoundingClientRect().top < line); addEventListener('scroll', stick, { passive: true }); addEventListener('resize', stick); stick();
    const row = $('ul', nav)!, links = $$<HTMLAnchorElement>('[data-cat]', nav), langs = $$<HTMLAnchorElement>('[data-lang]'), secs = $$('[data-group]'); let cur = '', later = 0;
    const mark = (id: string, address = true) => { if (id === cur) return; cur = id; links.forEach((l) => { const on = l.dataset.cat === id; if (on) { l.setAttribute('aria-current', 'true'); row.scrollTo({ left: l.offsetLeft - row.offsetLeft - (row.clientWidth - l.offsetWidth) / 2, behavior: calm.matches ? 'auto' : 'smooth' }); } else l.removeAttribute('aria-current'); }); langs.forEach((l) => { l.hash = id; }); clearTimeout(later); if (address) later = window.setTimeout(() => history.replaceState(history.state, '', `#${cur}`), 350); };
    const at = () => { const line = innerHeight * .4; let id = secs[0].id; for (const s of secs) if (s.getBoundingClientRect().top <= line) id = s.id; return id; };
    /* The address follows the reading, so that a refresh or the other language opens the same part. A link to one dish keeps its own address until the guest moves on. */
    let touched = false; ['wheel', 'touchmove', 'keydown', 'pointerdown'].forEach((e) => addEventListener(e, () => { touched = true; }, { passive: true, once: true }));
    const io = new IntersectionObserver(() => mark(at(), touched && (scrollY > innerHeight * .6 || !!location.hash)), { rootMargin: '-40% 0px -59% 0px' }); secs.forEach((s) => io.observe(s)); mark(at(), false);
  }
}

/* ---------- Old addresses from the earlier website ---------- */
{
  const old: Record<string, string> = { '#menu': lang === 'et' ? '/menuu/' : '/en/menu/', '#gallery': '#restoran', '#saal': '#restoran', '#book': '#kontakt', '#contact': '#kontakt', '#asukoht': '#kontakt', '#laud': '#kontakt' };
  const to = document.body.dataset.page === 'home' ? old[location.hash] : undefined; if (to) location.replace(to);
}

/* ---------- Heavier parts, fetched when they are needed ---------- */
{ const m = $('[data-map]'); if (m) { const io = seen(m, (on) => { if (on) { io.disconnect(); void import('./plan').then((x) => x.plan(m)); } }, '900px'); } }
