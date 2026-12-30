import { tallinn } from '../data/hours'; import { sign } from '../data/hours-text'; import type { Hours, Lang } from '../data/hours';
import './count';
/* Everything here adds to a page that already reads and works without it. */
const root = document.documentElement, lang = root.lang as Lang, calm = matchMedia('(prefers-reduced-motion: reduce)'), fine = matchMedia('(hover: hover) and (pointer: fine)'), small = matchMedia('(max-width: 900px)');
const clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v)), mix = (a: number, b: number, k: number) => a + (b - a) * k, soft = (k: number) => k * k * (3 - 2 * k), late = (k: number) => 1 - (1 - k) ** 3;
const $ = <T extends Element = HTMLElement>(s: string, r: ParentNode = document) => r.querySelector<T>(s);
const $$ = <T extends Element = HTMLElement>(s: string, r: ParentNode = document) => [...r.querySelectorAll<T>(s)];
/** Calls back when an element comes into view or leaves it. */
const seen = (el: Element, f: (on: boolean) => void, rootMargin = '0px') => { const io = new IntersectionObserver((es) => f(es.at(-1)!.isIntersecting), { rootMargin }); io.observe(el); return io; };
/** Everything that follows the scroll shares one clock, and only what is near the screen is moved. */
const moves: { el: Element; f: (r: DOMRect, h: number) => void }[] = []; let queued = false;
const frame = () => { queued = false; const h = innerHeight, todo = moves.map((m) => ({ m, r: m.el.getBoundingClientRect() })).filter(({ r }) => r.top < h * 1.4 && r.bottom > -h * .4); for (const { m, r } of todo) m.f(r, h); };
const ask = () => { if (!queued) { queued = true; requestAnimationFrame(frame); } }; addEventListener('scroll', ask, { passive: true }); addEventListener('resize', ask);
const follow = (el: Element, f: (r: DOMRect, h: number) => void) => { moves.push({ el, f }); ask(); };
type Petals = typeof import('./petals'); let petals: Petals | undefined; type Glide = { scrollTo(t: number, o?: object): void; stop(): void; start(): void; resize(): void }; let glide: Glide | undefined;
const jump = (y: number) => { if (glide) glide.scrollTo(y, { immediate: true, force: true }); scrollTo({ top: y, behavior: 'instant' }); };
const slide = (y: number) => { if (glide) glide.scrollTo(y, { duration: 1.1 }); else scrollTo({ top: y, behavior: calm.matches ? 'instant' : 'smooth' }); };

/* ---------- Between the pages: two roofs of colour rise, the logo stands for a moment, and they lift away ---------- */
{
  const KEY = 'chedi-kate', note = (v: string) => { try { sessionStorage.setItem(KEY, v); } catch { /* then it only lifts */ } };
  const open = () => { root.classList.remove('still', 'below'); void root.offsetWidth; root.classList.remove('shut'); setTimeout(() => petals?.blow(.5), 250); };
  const shut = () => { root.classList.add('below'); void root.offsetWidth; root.classList.remove('below'); void root.offsetWidth; root.classList.add('shut'); };
  if (root.classList.contains('shut')) { const main = $<HTMLImageElement>('main img[fetchpriority=high]'), wait = (ms: number) => new Promise((ok) => setTimeout(ok, ms)); void Promise.race([Promise.all([document.fonts.ready, main?.decode().catch(() => {}), wait(root.dataset.first ? 620 : 120)]), wait(1500)]).then(() => requestAnimationFrame(() => requestAnimationFrame(open))); }
  /* Back from the browser's own memory the page may still stand covered. */
  addEventListener('pageshow', (e) => { if (e.persisted) { note('lahti'); open(); } });
  let busy = false; const fetched = new Set<string>();
  const ahead = (e: Event) => { const a = (e.target as Element).closest?.<HTMLAnchorElement>('a[data-go]'); if (!a) return; const u = new URL(a.href); if (u.pathname === location.pathname || fetched.has(u.pathname)) return; fetched.add(u.pathname); const l = document.createElement('link'); l.rel = 'prefetch'; l.href = u.pathname; document.head.append(l); };
  document.addEventListener('pointerover', ahead, { passive: true }); document.addEventListener('touchstart', ahead, { passive: true });
  document.addEventListener('click', (e) => {
    const a = (e.target as Element).closest<HTMLAnchorElement>('a[data-go]'); if (!a || e.defaultPrevented || e.button || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || calm.matches) return;
    const u = new URL(a.href), same = u.pathname === location.pathname; e.preventDefault(); if (busy) return; busy = true; shut();
    setTimeout(() => { if (!same) { note('kinni'); location.assign(u.href); setTimeout(() => { busy = false; open(); }, 4000); return; }
      const to = u.hash.length > 1 ? document.getElementById(u.hash.slice(1)) : null; if (u.hash !== location.hash) history.pushState(null, '', u.hash || u.pathname); jump(to ? to.getBoundingClientRect().top + scrollY - (parseFloat(getComputedStyle(to).scrollMarginTop) || 0) : 0); to?.focus?.({ preventScroll: true });
      const pic = to && $<HTMLImageElement>('img', to); if (pic) pic.loading = 'eager'; void Promise.race([Promise.all([pic?.decode().catch(() => {}), new Promise((ok) => setTimeout(ok, 200))]), new Promise((ok) => setTimeout(ok, 800))]).then(() => { busy = false; open(); }); }, 760);
  });
}

/* ---------- Things that come in when they are reached ---------- */
{
  const io = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { e.target.classList.add('seen'); io.unobserve(e.target); } }), { rootMargin: '0px 0px -12% 0px' }); $$('[data-rise]').forEach((e) => io.observe(e));
  const words = $('[data-words]'); if (words) { const w = [...words.children]; if (calm.matches) w.forEach((x) => x.classList.add('on')); else { addEventListener('scroll', () => words.classList.add('armed'), { once: true, passive: true }); follow(words, (r, h) => { const p = (h * .86 - r.top) / (h * .3 + r.height * .62); w.forEach((x, i) => x.classList.toggle('on', p > i / w.length)); }); } }
  if (!calm.matches) {
    /* Plates turn as they pass, and those with a depth also travel at their own speed. */
    $$('[data-spin]').forEach((e) => { const d = Number(e.dataset.depth || 0); follow(e.dataset.depth ? e.parentElement! : e, (r, h) => { e.style.setProperty('--turn', `${((r.top / h) * -80).toFixed(2)}deg`); if (d) e.style.transform = `translate3d(0,${(r.top * d).toFixed(1)}px,0)`; }); });
    $$('[data-zoomin]').forEach((e) => { const i = $('img', e)!; follow(e, (r, h) => { const k = clamp((h - r.top) / (h + r.height)); i.style.transform = `scale(${(1.34 - .34 * k).toFixed(4)})`; }); });
  }
  /* Films are fetched when they are near and play only while they are on the screen. */
  const net = (navigator as Navigator & { connection?: { saveData?: boolean } }).connection;
  $$<HTMLVideoElement>('video[data-clip]').forEach((v) => {
    const n = small.matches && v.dataset.phone ? v.dataset.phone : v.dataset.clip!; if (small.matches && v.dataset.phone) { v.width = 1080; v.height = 1920; }
    const io = seen(v, (on) => { if (!on) return; io.disconnect(); v.poster = `${n}.webp`; if (calm.matches || net?.saveData) return; for (const [f, t] of [[`${n}-av1.mp4`, 'video/mp4; codecs="av01.0.08M.08"'], [`${n}.mp4`, 'video/mp4; codecs="avc1.640028"']]) { const s = document.createElement('source'); s.src = f; s.type = t; v.append(s); } v.preload = 'auto'; v.load(); seen(v, (o) => { if (o) v.play().catch(() => {}); else v.pause(); }, '60px'); }, small.matches ? '700px' : '1400px');
  });
}

/* ---------- The opening: letters, tree and table stand at three distances ---------- */
{
  const hero = $('[data-hero]');
  if (hero && !calm.matches) {
    const name = $('[data-name]', hero)!, tree = $('[data-tree]', hero)!, set = $('[data-set]', hero)!; let mx = 0, my = 0, x = 0, y = 0, on = false;
    const put = () => { const s = clamp(scrollY / hero.offsetHeight, 0, 1.2), h = hero.offsetHeight, k = small.matches ? 1 : 0; name.style.transform = `translate3d(${(-x * 10).toFixed(2)}px,${(s * h * mix(-.16, .3, k) - y * 6).toFixed(2)}px,0)`; tree.style.transform = `translate3d(${(x * 9).toFixed(2)}px,${(s * h * mix(.05, .16, k) + y * 5).toFixed(2)}px,0) scale(${(1 + s * mix(.1, .04, k)).toFixed(4)})`; set.style.transform = `translate3d(${(x * 26).toFixed(2)}px,${(s * h * mix(-.05, .05, k) + y * 12).toFixed(2)}px,0) scale(${(1 + s * mix(.2, .06, k)).toFixed(4)})`; };
    follow(hero.parentElement!, put); const ease = () => { x += (mx - x) * .08; y += (my - y) * .08; put(); if (Math.abs(mx - x) + Math.abs(my - y) > .002) requestAnimationFrame(ease); else on = false; };
    if (fine.matches) hero.addEventListener('pointermove', (e) => { mx = (e.clientX / innerWidth) * 2 - 1; my = (e.clientY / innerHeight) * 2 - 1; if (!on) { on = true; requestAnimationFrame(ease); } }, { passive: true });
  }
}

/* ---------- The wok opens from a small window to the full screen ---------- */
{
  const fire = $('[data-fire]');
  if (fire && !calm.matches) { const f = $('[data-frame]', fire)!, say = $('[data-say]', fire)!; follow(fire, (r, h) => { const k = soft(clamp((h * .72 - r.top) / (h * 1.28))), w = innerWidth, n = small.matches; f.style.clipPath = `inset(${(mix(n ? .3 : .3, 0, k) * h).toFixed(1)}px ${(mix(n ? .1 : .25, 0, k) * w).toFixed(1)}px round ${(mix(.24, 0, k) * h).toFixed(1)}px)`; say.classList.toggle('on', k > .93); }); }
}

/* ---------- Six dishes on one large turning table ---------- */
{
  const box = $('[data-dishes]');
  if (box && !calm.matches) {
    const stage = $('[data-stage]', box)!, disc = $('[data-disc]', box)!, li = $$('[data-dish]', box), plates = $$('[data-plate]', box), dots = $$('[data-dot]', box), steps = $$<HTMLButtonElement>('[data-step]', box), n = li.length; let cur = -1, W = 0, H = 0, S = 0, cx = 0, cy = 0, R = 0, A = 0, wide = true; const flat = matchMedia('(max-width: 900px) and (max-aspect-ratio: 5/4)');
    const measure = () => { W = stage.clientWidth; H = stage.clientHeight; wide = !flat.matches; if (wide) { S = Math.min(H * .84, W * .48); cx = W * .735; cy = H * .5; R = Math.max(H, S * 1.2); A = 42; } else { const low = H < 621; S = Math.min(W * .9, H * (low ? .41 : .47)); cx = W / 2; cy = H * (low ? .285 : .315); R = Math.max(W * 1.08, S * 1.25); A = 47; }
      const D = (R + S * .56) * 2; disc.style.width = disc.style.height = `${D}px`; disc.style.transform = wide ? `translate(${cx + R - D / 2}px,${cy - D / 2}px)` : `translate(${cx - D / 2}px,${cy + R - D / 2}px)`; plates.forEach((p) => { p.style.width = `${S}px`; }); };
    const show = (i: number) => { if (i === cur) return; cur = i; li.forEach((e, k) => e.classList.toggle('on', k === i)); dots.forEach((e, k) => (k === i ? e.setAttribute('aria-current', 'true') : e.removeAttribute('aria-current'))); steps[0].disabled = i === 0; steps[1].disabled = i === n - 1; const d = li[i].dataset; stage.style.setProperty('--bg', d.bg!); stage.style.setProperty('--ink', d.ink!); stage.style.setProperty('--rim', d.rim!); };
    const place = (p: number) => { plates.forEach((e, i) => { const d = i - p, near = Math.abs(d); if (near > 1.7) { e.style.visibility = 'hidden'; return; } e.style.visibility = ''; const a = (d * A * Math.PI) / 180, x = wide ? cx + R - R * Math.cos(a) : cx + R * Math.sin(a), y = wide ? cy + R * Math.sin(a) : cy + R - R * Math.cos(a), k = 1 - .4 * Math.min(1, near); e.style.transform = `translate3d(${(x - S / 2).toFixed(1)}px,${(y - S / 2).toFixed(1)}px,0) rotate(${(d * (wide ? -A : A) * 2.1).toFixed(2)}deg) scale(${k.toFixed(4)})`; }); };
    /* A dish rests for a while before the next one comes round. */
    const rest = (q: number) => { const i = Math.floor(q), f = q - i; return i + soft(clamp((f - .2) / .6)); };
    { const io = seen(box, (on) => { if (on) { io.disconnect(); $$<HTMLImageElement>('img', box).forEach((i) => { i.loading = 'eager'; }); } }, '1600px'); }
    measure(); follow(box, (r, h) => { const q = clamp(-r.top / (r.height - h)) * (n - 1), p = rest(q); show(Math.round(p)); place(p); }); new ResizeObserver(() => { measure(); ask(); }).observe(stage);
    const go = (i: number) => { const r = box.getBoundingClientRect(); slide(r.top + scrollY + ((r.height - innerHeight) * clamp(i, 0, n - 1)) / (n - 1)); };
    steps.forEach((b) => b.addEventListener('click', () => go(cur + Number(b.dataset.step)))); dots.forEach((b, i) => b.addEventListener('click', () => go(i)));
    box.addEventListener('keydown', (e) => { const d = e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? -1 : 0; if (d) { e.preventDefault(); go(cur + d); } });
    /* Guests who move from link to link with the keyboard bring the right dish with them. */
    li.forEach((e, i) => e.addEventListener('focusin', () => { if (i !== cur) go(i); }));
    let from: { x: number; y: number } | null = null; stage.addEventListener('pointerdown', (e) => { if (e.button || (e.target as Element).closest('a,button')) return; from = { x: e.clientX, y: e.clientY }; stage.classList.add('held'); if (e.pointerType === 'mouse') stage.setPointerCapture(e.pointerId); });
    const end = (e: PointerEvent) => { stage.classList.remove('held'); if (!from) return; const dx = e.clientX - from.x, dy = e.clientY - from.y; from = null; const d = wide && Math.abs(dy) > Math.abs(dx) ? dy : dx; if (e.type === 'pointerup' && Math.abs(d) > 36) go(cur + (d < 0 ? 1 : -1)); }; stage.addEventListener('pointerup', end); stage.addEventListener('pointercancel', end);
  }
}

/* ---------- Through the moon gate into the dining room, and on into the next room ---------- */
{
  const room = $('[data-room]');
  if (room && !calm.matches) {
    const g = $$('[data-gate]', room), im = g.map((e) => $<HTMLImageElement>('img', e)!), a = $('[data-left]', room)!, b = $('[data-right]', room)!, T = [[-.02, .27], [.35, .6], [.68, .94]], C = [[50, 50], [62, 47], [40, 52]]; { const io = seen(room, (on) => { if (on) { io.disconnect(); im.forEach((i) => { i.loading = 'eager'; }); } }, '1600px'); }
    follow(room, (r, h) => { const w = innerWidth, p = -r.top / (r.height - h), far = Math.hypot(w, h) * .64, min = Math.min(w, h); g.forEach((e, i) => { const k = clamp((p - T[i][0]) / (T[i][1] - T[i][0])), q = i ? k * k * (1.6 - .6 * k) : soft(k), rad = i ? q * far : mix(min * (small.matches ? .3 : .17), far, q); e.style.clipPath = k >= 1 ? 'none' : `circle(${rad.toFixed(1)}px at ${C[i][0]}% ${C[i][1]}%)`; e.style.visibility = i && !k ? 'hidden' : ''; const life = clamp((p - T[i][0] + .05) / .52); im[i].style.transform = `scale(${(1.02 + .42 * life).toFixed(4)})`; });
      const s = clamp((p - .005) / .24) ** 1.35; a.style.transform = `translate3d(${(-s * 62).toFixed(2)}vw,0,0)`; b.style.transform = `translate3d(${(s * 62).toFixed(2)}vw,0,0)`; });
  }
}

/* ---------- Pictures that are moved by hand ---------- */
{
  const tip = document.createElement('div'); tip.className = 'tip'; tip.setAttribute('aria-hidden', 'true');
  $$('[data-drag]').forEach((u) => {
    if (!calm.matches && !small.matches) follow(u, (r, h) => { u.style.transform = `translate3d(${((1 - late(clamp((h - r.top) / (h * .9)))) * 22).toFixed(2)}vw,0,0)`; });
    if (!fine.matches) return; document.body.append(tip); let x0 = 0, s0 = 0, v = 0, last = 0, down = false, raf = 0;
    u.addEventListener('pointerdown', (e) => { if (e.button || e.pointerType !== 'mouse') return; e.preventDefault(); u.focus({ preventScroll: true }); down = true; x0 = last = e.clientX; s0 = u.scrollLeft; v = 0; cancelAnimationFrame(raf); u.setPointerCapture(e.pointerId); u.classList.add('held'); });
    u.addEventListener('pointermove', (e) => { tip.textContent = u.dataset.tip!; tip.style.transform = `translate(${e.clientX}px,${e.clientY}px) translate(-50%,-50%)`; if (!down) return; u.scrollLeft = s0 - (e.clientX - x0); v = v * .6 + (last - e.clientX) * .4; last = e.clientX; });
    const up = () => { if (!down) return; down = false; u.classList.remove('held'); const run = () => { v *= .945; u.scrollLeft += v; if (Math.abs(v) > .3) raf = requestAnimationFrame(run); }; if (!calm.matches) run(); }; u.addEventListener('pointerup', up); u.addEventListener('pointercancel', up);
    u.addEventListener('pointerenter', () => tip.classList.add('on')); u.addEventListener('pointerleave', () => tip.classList.remove('on')); addEventListener('scroll', () => { if (!u.matches(':hover')) tip.classList.remove('on'); }, { passive: true });
  });
}

/* ---------- Groups: a picture follows the pointer along the list ---------- */
{
  const box = $('[data-kinds]'); if (box && fine.matches && !small.matches) { const p = $('[data-peek]', box)!, im = $$<HTMLImageElement>('img', p); im.forEach((i) => { i.loading = 'eager'; }); let x = 0, y = 0, gx = 0, gy = 0, on = false; const run = () => { x += (gx - x) * .12; y += (gy - y) * .12; p.style.transform = `translate3d(${x.toFixed(1)}px,${y.toFixed(1)}px,0) rotate(${clamp((gx - x) * .02, -5, 5).toFixed(2)}deg)`; if (Math.abs(gx - x) + Math.abs(gy - y) > .3) requestAnimationFrame(run); else on = false; };
    $$('[data-kind]', box).forEach((l) => l.addEventListener('pointerenter', () => { im.forEach((i, k) => i.classList.toggle('on', k === Number(l.dataset.kind))); p.classList.add('open'); })); const home = () => { const r = box.getBoundingClientRect(); gx = r.width * .62; gy = Math.max(30, (r.height - p.offsetHeight) * .42); if (!on) { on = true; requestAnimationFrame(run); } }; home(); x = gx; y = gy; im[0].classList.add('on'); const io = seen(box, (o) => { if (o) { io.disconnect(); p.classList.add('open'); } }, '-30% 0px'); $('ul', box)!.addEventListener('pointerleave', home); addEventListener('resize', home);
    $('ul', box)!.addEventListener('pointermove', (e) => { const r = box.getBoundingClientRect(); gx = clamp(e.clientX - r.left + 40, 0, r.width - p.offsetWidth - 20); gy = e.clientY - r.top - p.offsetHeight * .5; if (!on) { on = true; requestAnimationFrame(run); } }, { passive: true }); }
}

/* ---------- Buttons fill from where the pointer comes in ---------- */
if (fine.matches) document.addEventListener('pointerover', (e) => { const b = (e.target as Element).closest<HTMLElement>('.btn'); if (!b || b.contains(e.relatedTarget as Node)) return; const r = b.getBoundingClientRect(); b.style.setProperty('--x', `${e.clientX - r.left}px`); b.style.setProperty('--y', `${e.clientY - r.top}px`); }, { passive: true });

/* ---------- The address for groups can be copied ---------- */
{ const b = $<HTMLButtonElement>('[data-copy]'), say = $('[data-copy-say]'); if (b && say) { const was = b.textContent!; b.addEventListener('click', async () => { let ok = false; try { await navigator.clipboard.writeText(b.dataset.copy!); ok = true; } catch { /* said below */ } b.textContent = say.textContent = ok ? b.dataset.done! : b.dataset.failed!; setTimeout(() => { b.textContent = was; say.textContent = ''; }, 2600); }); } }

/* ---------- Open or closed, in Tallinn time ---------- */
{
  const spots = $$('[data-status]'), { hours, askByPhone } = JSON.parse(document.body.dataset.hours!) as { hours: Hours; askByPhone: string[] };
  const say = () => { const s = sign(hours, askByPhone, tallinn(), lang); spots.forEach((e) => { if (e.textContent !== s) e.textContent = s; }); };
  say(); setInterval(() => { if (!document.hidden) say(); }, 30_000); document.addEventListener('visibilitychange', () => { if (!document.hidden) say(); });
}

/* ---------- The bar and the phone menu ---------- */
{
  const bar = $('[data-bar]')!, panel = $<HTMLDialogElement>('[data-panel]')!, burger = $('[data-burger]')!; let y = scrollY, up = 0;
  const strip = () => { const d = scrollY - y; y = scrollY; const past = scrollY > (document.body.dataset.page === 'home' ? innerHeight * .9 : 320); if (past !== bar.classList.contains('strip')) { bar.classList.remove('move', 'show'); bar.classList.toggle('strip', past); if (past) requestAnimationFrame(() => requestAnimationFrame(() => bar.classList.add('move'))); up = 0; }
    up = Math.sign(d) === Math.sign(up) ? up + d : d; if (past) { if (up < -26) bar.classList.add('show'); else if (up > 8) bar.classList.remove('show'); } root.classList.toggle('strip-on', past && bar.classList.contains('show')); };
  addEventListener('scroll', strip, { passive: true }); strip(); bar.addEventListener('focusin', () => { if (bar.classList.contains('strip')) { bar.classList.add('show'); root.classList.add('strip-on'); } });
  let t = 0; const close = (now = false) => { if (!panel.open) return; if (now || calm.matches) { panel.close(); return; } panel.classList.add('off'); clearTimeout(t); t = window.setTimeout(() => panel.close(), 400); };
  const open = () => { clearTimeout(t); panel.classList.remove('off', 'hush'); panel.showModal(); root.style.overflow = 'hidden'; glide?.stop(); };
  burger.addEventListener('click', (e) => { e.preventDefault(); open(); }); burger.addEventListener('keydown', (e) => { if (e.key === ' ') { e.preventDefault(); open(); } });
  $('[data-close]', panel)!.addEventListener('click', () => close()); panel.addEventListener('cancel', (e) => { e.preventDefault(); close(); }); panel.addEventListener('close', () => { root.style.overflow = ''; glide?.start(); panel.classList.remove('off', 'hush'); });
  /* The panel is as red as the cover, so its words go out and the cover takes its place unseen. */
  panel.addEventListener('click', (e) => { const a = (e.target as Element).closest('a'); if (a) { if (a.matches('[data-go]') && !calm.matches) { panel.classList.add('hush'); setTimeout(() => close(true), 730); } else close(); } });
  matchMedia('(min-width: 901px)').addEventListener('change', (e) => { if (e.matches) close(true); });
}

/* ---------- Petals and even scrolling, once the page itself is ready ---------- */
{
  const c = $<HTMLCanvasElement>('#petals'), go = (f: () => void, ms: number) => { const later = () => setTimeout(f, ms); if (document.readyState === 'complete') later(); else addEventListener('load', later, { once: true }); };
  if (c && !calm.matches) { go(() => { void import('./petals').then((m) => { petals = m; m.start(c); }); }, root.dataset.first ? 700 : 200); document.addEventListener('pointerdown', (e) => { const b = (e.target as Element).closest('.btn'); if (b) { const r = b.getBoundingClientRect(); petals?.burst(e.clientX, r.top + 6); } }, { passive: true }); }
  if (fine.matches && !calm.matches) go(() => { void import('lenis').then(({ default: Lenis }) => { const l = new Lenis({ lerp: .13, wheelMultiplier: 1, autoRaf: true }); glide = l as unknown as Glide; if ($<HTMLDialogElement>('[data-panel]')!.open) l.stop(); }); }, 60);
}

/* ---------- The menu: which part is being read ---------- */
{
  const nav = $('[data-cats]');
  if (nav) {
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
