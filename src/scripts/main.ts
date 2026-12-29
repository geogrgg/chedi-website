import { startPetals, survey, blow } from './petals';
import { status, tallinn } from '../data/hours';
import { hours, unsure } from '../data/site';

const html = document.documentElement, calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
const $ = <T extends Element = HTMLElement>(s: string, r: ParentNode = document) => r.querySelector<T>(s);
const $$ = <T extends Element = HTMLElement>(s: string, r: ParentNode = document) => [...r.querySelectorAll<T>(s)];
const wait = (ms: number) => new Promise((ok) => setTimeout(ok, ms));
let off: (() => void)[] = [], onFrame: ((y: number, h: number) => void)[] = [];

/* ---------- One page ---------- */
function start() {
  const stop = new AbortController(), o = { signal: stop.signal }; off.push(() => stop.abort());
  const io = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { e.target.classList.add('seen'); io.unobserve(e.target); } }), { rootMargin: '0px 0px -12% 0px' });
  $$('[data-in]').forEach((e) => io.observe(e)); off.push(() => io.disconnect());

  /* Films play only while they are on screen. */
  const phone = matchMedia('(max-width: 860px) and (orientation: portrait)').matches;
  const film = $<HTMLVideoElement>('[data-film]'); if (film) { if (phone) film.poster = film.dataset.posterPhone!; film.src = (phone ? film.dataset.filmPhone : film.dataset.film)!; }
  const vo = new IntersectionObserver((es) => es.forEach((e) => { const v = e.target as HTMLVideoElement; if (e.isIntersecting) { if (!v.src && v.dataset.clip) v.src = v.dataset.clip; if (!calm) v.play().catch(() => {}); } else v.pause(); }), { rootMargin: '10%' });
  $$('video').forEach((v) => vo.observe(v)); off.push(() => vo.disconnect());

  /* Open or closed, in Tallinn time */
  const st = $('[data-status]');
  if (st) { const say = () => { const now = tallinn(), s = status(hours, now), et = st.dataset.lang === 'et'; const day = s.open ? now.slice(0, 10) : s.next?.date ?? '';
    if (unsure.includes(day) || unsure.includes(now.slice(0, 10))) { st.textContent = st.dataset.holiday!; return; }
    const on = et ? ['esmaspäeval', 'teisipäeval', 'kolmapäeval', 'neljapäeval', 'reedel', 'laupäeval', 'pühapäeval'] : ['on Monday', 'on Tuesday', 'on Wednesday', 'on Thursday', 'on Friday', 'on Saturday', 'on Sunday'];
    const h = (v: string) => v.replace(':', '.'); st.textContent = s.open ? (et ? `Avatud kuni ${h(s.until)}` : `Open until ${h(s.until)}`) : s.next ? (et ? `Suletud, avame ${s.next.days === 0 ? 'täna' : s.next.days === 1 ? 'homme' : on[(new Date(`${s.next.date}T00:00Z`).getUTCDay() + 6) % 7]} kell ${h(s.next.time)}` : `Closed, opens ${s.next.days === 0 ? 'today' : s.next.days === 1 ? 'tomorrow' : on[(new Date(`${s.next.date}T00:00Z`).getUTCDay() + 6) % 7]} at ${h(s.next.time)}`) : ''; };
    say(); const i = setInterval(say, 30_000); off.push(() => clearInterval(i)); }

  /* Top bar and the phone menu */
  const nav = $('[data-nav]')!, fl = $('[data-float]')!, panel = $('[data-panel]')!, burger = $('[data-burger]')!; let ly = scrollY, dir = 0;
  onFrame.push((y, h) => { const d = y - ly; ly = y; if (Math.abs(d) > .5) dir = d; const low = y > h * .3; nav.classList.toggle('low', low); const away = low && dir > 0 && !panel.classList.contains('on'); nav.classList.toggle('away', away); html.classList.toggle('navon', low && !away); const lb = $('#laud')?.getBoundingClientRect(); fl.classList.toggle('on', y > h * .8 && y + h < document.body.scrollHeight - 260 && !(lb && lb.top < h * .8 && lb.bottom > h * .3)); });
  const show = (on: boolean) => { if (on) { panel.hidden = false; void panel.offsetWidth; } panel.classList.toggle('on', on); burger.setAttribute('aria-expanded', String(on)); html.style.overflow = on ? 'hidden' : ''; if (on) { $('[data-close]')!.focus({ preventScroll: true }); blow(.4); } else { setTimeout(() => { if (!panel.classList.contains('on')) panel.hidden = true; }, 320); } };
  burger.addEventListener('click', () => show(true)); $('[data-close]')!.addEventListener('click', () => { show(false); burger.focus(); }); panel.addEventListener('click', (e) => { if ((e.target as Element).closest('a')) show(false); });
  addEventListener('keydown', (e) => { if (e.key === 'Escape' && panel.classList.contains('on')) { show(false); burger.focus(); } }, o);

  /* The headline lights up word by word */
  const words = $('[data-words]'); if (words) { const w = $$('span', words); onFrame.push((_, h) => { const r = words.getBoundingClientRect(); const p = calm ? 1 : (h * .86 - r.top) / (h * .5 + r.height * .4); w.forEach((e, i) => e.classList.toggle('on', p > (i + .4) / w.length)); }); }
  turntable(o); screen(); mapView(o); tabs();
  dirty = true; survey();
}

/* ---------- The turning table: the page's scroll turns it, one dish at a time ---------- */
function turntable(o: { signal: AbortSignal }) {
  const box = $('[data-turn]'); if (!box) return; const disc = $('[data-disc]', box)!, dishes = $$('[data-dish]', box), names = $$('[data-name]', box), n = dishes.length; let cur = -1, now = 0;
  const span = () => box.offsetHeight - innerHeight, top = () => box.getBoundingClientRect().top + scrollY;
  const go = (i: number) => scrollTo({ top: top() + span() * (Math.min(n - 1, Math.max(0, i)) / (n - 1)), behavior: calm ? 'auto' : 'smooth' });
  const step = (x: number) => { const i = Math.floor(x), f = x - i, k = Math.min(1, Math.max(0, (f - .16) / .68)); return i + k * k * k * (k * (6 * k - 15) + 10); };
  const paint = (y: number) => { const p = Math.min(1, Math.max(0, (y - top()) / span())); const t = step(p * (n - 1)); now += (t - now) * (calm ? 1 : .16); if (Math.abs(t - now) < .0004) now = t; else dirty = true; disc.style.setProperty('--t', `${(-now * 360 / n).toFixed(3)}deg`); const i = Math.round(now); if (i !== cur) { cur = i; dishes.forEach((d, k) => d.classList.toggle('on', k === i)); names.forEach((d, k) => d.classList.toggle('on', k === i)); } };
  onFrame.push((y, h) => { const r = box.getBoundingClientRect(); if (r.top < h && r.bottom > 0) paint(y); });
  $$('[data-step]', box).forEach((b) => b.addEventListener('click', () => go(cur + Number(b.dataset.step)))); dishes.forEach((d, i) => d.addEventListener('click', () => go(i)));
  let x0: number | null = null; const st = $('.stage', box)!; st.addEventListener('touchstart', (e) => { x0 = e.touches[0].clientX; }, { passive: true, ...o }); st.addEventListener('touchend', (e) => { if (x0 === null) return; const d = e.changedTouches[0].clientX - x0; x0 = null; if (Math.abs(d) > 50) go(cur - Math.sign(d)); }, { passive: true, ...o });
}

/* ---------- The folding screen opens as it comes into view ---------- */
function screen() {
  const s = $('[data-screen]'); if (!s) return; const ps = $$('.pan', s), m = (ps.length - 1) / 2, small = matchMedia('(max-width: 860px)');
  onFrame.push((_, h) => { const r = s.getBoundingClientRect(); if (r.top > h || r.bottom < 0) return;
    if (small.matches) { ps.forEach((p) => { p.style.transform = ''; p.style.removeProperty('--dim'); }); return; }
    const k = calm ? 1 : Math.min(1, Math.max(0, (h * .98 - r.top) / (h * .72))), e = 1 - (1 - k) ** 2.2, a = 74 - 57 * e, rad = a * Math.PI / 180, w = ps[0].offsetWidth;
    ps.forEach((p, i) => { const sg = i % 2 ? -1 : 1; p.style.transform = `translate3d(${((i - m) * w * Math.cos(rad)).toFixed(2)}px,0,0) rotateY(${(sg * a).toFixed(2)}deg)`; p.style.setProperty('--dim', String(((sg > 0 ? .10 : .42) * (a / 40)).toFixed(3))); }); });
}

/* ---------- The map: drag, pinch, wheel with ctrl, or the buttons ---------- */
function mapView(o: { signal: AbortSignal }) {
  const box = $('[data-map]'); if (!box) return; const svg = $<SVGSVGElement>('svg', box)!, tags = $$('[data-at]', box).map((e) => ({ e, p: e.dataset.at!.split(' ').map(Number) }));
  const home = box.dataset.c!.split(' ').map(Number); let [cx, cy] = home, z = 1, goal = { x: cx, y: cy, z: 1 }, raf = 0;
  const unit = () => (box.clientWidth < 700 ? 1.12 : 1.02) * z;
  const draw = () => { const W = box.clientWidth, H = box.clientHeight, u = unit(); svg.setAttribute('viewBox', `${cx - W * u / 2} ${cy - H * u / 2} ${W * u} ${H * u}`); for (const { e, p } of tags) { const st = e.classList.contains('st'); e.style.transform = `translate(${((p[0] - cx) / u + W / 2).toFixed(1)}px,${((p[1] - cy) / u + H / 2).toFixed(1)}px) ${e.classList.contains('pin') ? '' : `translate(-50%,-50%)${st ? ' rotate(var(--r))' : ''}`}`; if (st) e.style.opacity = u > 1.5 ? '0' : '1'; } };
  const run = () => { cancelAnimationFrame(raf); const f = () => { const k = calm ? 1 : .18; cx += (goal.x - cx) * k; cy += (goal.y - cy) * k; z += (goal.z - z) * k; draw(); if (Math.abs(goal.x - cx) + Math.abs(goal.y - cy) > .3 || Math.abs(goal.z - z) > .002) raf = requestAnimationFrame(f); }; raf = requestAnimationFrame(f); };
  const lim = () => { goal.z = Math.min(2, Math.max(.34, goal.z)); goal.x = Math.min(2900, Math.max(170, goal.x)); goal.y = Math.min(2160, Math.max(140, goal.y)); };
  const zoom = (k: number, px = box.clientWidth / 2, py = box.clientHeight / 2) => { const u0 = unit() / z * goal.z, a = goal.x + (px - box.clientWidth / 2) * u0, b = goal.y + (py - box.clientHeight / 2) * u0; const old = goal.z; goal.z *= k; lim(); const r = goal.z / old; goal.x = a - (a - goal.x) * r; goal.y = b - (b - goal.y) * r; lim(); run(); };
  $$('[data-zoom]', box).forEach((b) => b.addEventListener('click', () => zoom(Number(b.dataset.zoom))));
  const pts = new Map<number, { x: number; y: number }>(); let gap = 0;
  box.addEventListener('pointerdown', (e) => { if ((e.target as Element).closest('a,button')) return; pts.set(e.pointerId, { x: e.clientX, y: e.clientY }); if (e.pointerType === 'mouse' || pts.size > 1) box.setPointerCapture(e.pointerId); box.classList.add('held'); gap = 0; });
  box.addEventListener('pointermove', (e) => { const p = pts.get(e.pointerId); if (!p) return; const dx = e.clientX - p.x, dy = e.clientY - p.y; p.x = e.clientX; p.y = e.clientY; const u = unit(); if (pts.size === 1) { goal.x -= dx * u; if (e.pointerType === 'mouse') goal.y -= dy * u; lim(); cx = goal.x; cy = goal.y; cancelAnimationFrame(raf); draw(); } else { const [a, b] = [...pts.values()], d = Math.hypot(a.x - b.x, a.y - b.y), r = box.getBoundingClientRect(); goal.x -= dx * u / 2; goal.y -= dy * u / 2; if (gap) zoom(gap / d, (a.x + b.x) / 2 - r.left, (a.y + b.y) / 2 - r.top); gap = d; run(); } });
  const up = (e: PointerEvent) => { pts.delete(e.pointerId); gap = 0; if (!pts.size) box.classList.remove('held'); }; ['pointerup', 'pointercancel', 'lostpointercapture'].forEach((n) => box.addEventListener(n as 'pointerup', up));
  box.addEventListener('touchmove', (e) => { if (e.touches.length > 1) e.preventDefault(); }, { passive: false }); box.addEventListener('wheel', (e) => { if (!e.ctrlKey && !e.metaKey) return; e.preventDefault(); const r = box.getBoundingClientRect(); zoom(Math.exp(e.deltaY * .008), e.clientX - r.left, e.clientY - r.top); }, { passive: false });
  const ro = new ResizeObserver(draw); ro.observe(box); off.push(() => { ro.disconnect(); cancelAnimationFrame(raf); }); draw(); void o;
  /* Comes closer to Chedi as it is scrolled to */
  if (!calm) { z = goal.z = 1.9; draw(); const io = new IntersectionObserver((es) => { if (es[0].isIntersecting) { io.disconnect(); goal = { x: home[0], y: home[1], z: 1 }; const t0 = performance.now(); const f = (t: number) => { if (pts.size || goal.z !== 1) return; const k = Math.min(1, (t - t0) / 1900), q = 1 - (1 - k) ** 3; z = 1.9 - .9 * q; draw(); if (k < 1) raf = requestAnimationFrame(f); else z = 1; }; raf = requestAnimationFrame(f); } }, { threshold: .45 }); io.observe(box); off.push(() => io.disconnect()); }
}

/* ---------- The parts of the menu ---------- */
function tabs() {
  const t = $('[data-tabs] div'); if (!t) return; const links = $$<HTMLAnchorElement>('[data-tab]', t), secs = $$('[data-group]'); let cur = '';
  onFrame.push((_, h) => { let id = ''; secs.forEach((s) => { if (s.getBoundingClientRect().top < h * .42) id = s.id; }); if (id === cur) return; cur = id; links.forEach((a) => { const on = a.dataset.tab === id; a.classList.toggle('on', on); if (on) { a.setAttribute('aria-current', 'true'); t.scrollTo({ left: a.offsetLeft - t.clientWidth / 2 + a.offsetWidth / 2, behavior: calm ? 'auto' : 'smooth' }); } else a.removeAttribute('aria-current'); }); });
}

/* ---------- From page to page: the doors close, the page changes, the doors open ---------- */
const preview = 'preview' in html.dataset, cache = new Map<string, Promise<Document>>();
const fetchPage = (u: string) => { let p = cache.get(u); if (!p) { p = fetch(u).then(async (r) => { if (!r.ok) throw new Error('page'); const d = new DOMParser().parseFromString(await r.text(), 'text/html'); if (!d.getElementById('page')) throw new Error('page'); return d; }); p.catch(() => cache.delete(u)); cache.set(u, p); } return p; };
const jump = (hash: string) => { const e = hash.length > 1 && document.getElementById(hash.slice(1)); if (e) scrollTo({ top: e.getBoundingClientRect().top + scrollY - Number.parseFloat(getComputedStyle(e).scrollMarginTop || '0'), behavior: 'instant' as ScrollBehavior }); else scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior }); };
let busy = false;
async function go(url: URL, push: boolean) {
  if (busy) return; busy = true; const key = url.pathname;
  try {
    const got = fetchPage(url.origin + key); blow(1); if (!calm) { html.dataset.doors = 'shut'; } const [doc] = await Promise.all([got, wait(calm ? 0 : 600)]);
    off.forEach((f) => f()); off = []; onFrame = []; html.style.overflow = '';
    const next = document.adoptNode(doc.getElementById('page')!.cloneNode(true)) as HTMLElement; $('#page')!.replaceWith(next); html.lang = doc.documentElement.lang; document.title = doc.title;
    const st = $$('style', doc.head).filter((s) => !s.closest('noscript') && !$$('style', document.head).some((x) => x.textContent === s.textContent)); st.forEach((s) => document.head.append(s.cloneNode(true)));
    ['meta[name=description]', 'link[rel=canonical]'].forEach((q) => { const a = $(q), b = $(q, doc); if (a && b) a.replaceWith(b.cloneNode()); });
    if (push && !preview) history.pushState({}, '', url.href); start(); jump(url.hash); const m = $('#sisu')!; m.tabIndex = -1; m.focus({ preventScroll: true }); m.style.outline = 'none';
    await wait(60); html.dataset.doors = 'open'; dirty = true;
  } catch { location.assign(url.href); } finally { busy = false; }
}
document.addEventListener('click', (e) => {
  const a = (e.target as Element).closest?.<HTMLAnchorElement>('a[href]'); if (!a || e.defaultPrevented || e.button || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || a.target) return;
  const here = $('#page')!.dataset.page, to = a.dataset.go, u = new URL(a.href);
  if (to && to !== here) { e.preventDefault(); void go(u, true); return; }
  if ((to && to === here) || a.getAttribute('href')!.startsWith('#')) { e.preventDefault(); const el = u.hash.length > 1 ? document.getElementById(u.hash.slice(1)) : null; scrollTo({ top: el ? el.getBoundingClientRect().top + scrollY - Number.parseFloat(getComputedStyle(el).scrollMarginTop || '0') : 0, behavior: calm ? 'auto' : 'smooth' }); if (!preview && u.hash) history.replaceState({}, '', u.hash); }
});
document.addEventListener('pointerover', (e) => { const a = (e.target as Element).closest?.<HTMLAnchorElement>('a[data-go]'); if (a && a.dataset.go !== $('#page')!.dataset.page) fetchPage(new URL(a.href).origin + new URL(a.href).pathname).catch(() => {}); }, { passive: true });
if (!preview) addEventListener('popstate', () => { void go(new URL(location.href), false); });

/* ---------- One clock for everything tied to the scroll ---------- */
let dirty = true, py = -1, ph = 0;
const tick = () => { const y = scrollY, h = innerHeight; if (dirty || y !== py || h !== ph) { dirty = false; py = y; ph = h; onFrame.forEach((f) => f(y, h)); } requestAnimationFrame(tick); };
addEventListener('resize', () => { dirty = true; });
start(); tick(); const cv = document.getElementById('petals') as HTMLCanvasElement; startPetals(cv, cv.dataset.branchSrc!);
if (location.hash && !preview) requestAnimationFrame(() => jump(location.hash));
