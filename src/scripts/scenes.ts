/** The scenes after the table: photographs that lie at different depths, the film of the wok, and the map. */
import { $, $$, clamp, ease, ends, mix, moves, onPage, since } from './page';
onPage((signal) => {
  /* Pictures drift a little against the page while it is scrolled. One update per frame, only for what is in view. */
  const deep = $$('[data-drift]').map((box) => ({ box, e: (box.querySelector('img') ? [...box.children] : []) as HTMLElement[], k: Number(box.dataset.drift), t: 0, h: 0, on: false }));
  if (moves() && deep.length) {
    let raf = 0; const draw = () => { raf = 0; const v = innerHeight, s = scrollY; for (const d of deep) { if (!d.on) continue; const y = ((d.t + d.h / 2 - s - v / 2) / v) * d.k * v; d.e.forEach((x) => { x.style.transform = `translate3d(0,${(-y).toFixed(1)}px,0)`; }); } };
    const size = () => { deep.forEach((d) => { const r = d.box.getBoundingClientRect(); d.t = r.top + scrollY; d.h = r.height; }); draw(); }, ask = () => { raf ||= requestAnimationFrame(draw); };
    const io = new IntersectionObserver((es) => { es.forEach((e) => { deep.find((d) => d.box === e.target)!.on = e.isIntersecting; }); ask(); }, { rootMargin: '25% 0px' }); deep.forEach((d) => io.observe(d.box)); const ro = new ResizeObserver(size); ro.observe(document.body); size();
    addEventListener('scroll', ask, { signal, passive: true }); ends(signal, () => { io.disconnect(); ro.disconnect(); cancelAnimationFrame(raf); });
  }
  /* The film is fetched when its place comes near, plays only while it is seen, and is always silent. */
  const film = $<HTMLVideoElement>('[data-film]');
  if (film) {
    let near = false, seen = false; const saves = (navigator as Navigator & { connection?: { saveData?: boolean } }).connection?.saveData;
    const go = () => { film.muted = true; if (!near || saves || !moves()) { film.pause(); return; } if (!film.childElementCount) { const f = matchMedia('(max-aspect-ratio: 1/1)').matches ? film.dataset.tall! : film.dataset.wide!; for (const [s, t] of [['-av1.mp4', 'video/mp4; codecs="av01.0.08M.08"'], ['.mp4', 'video/mp4; codecs="avc1.640028"']]) film.append(Object.assign(document.createElement('source'), { src: f + s, type: t })); film.load(); } if (seen && !document.hidden) film.play().catch(() => {}); else film.pause(); };
    film.addEventListener('playing', () => film.classList.add('on'), { signal, once: true }); document.addEventListener('visibilitychange', go, { signal });
    const a = new IntersectionObserver(([e]) => { near = e.isIntersecting; go(); }, { rootMargin: '70% 0px' }), b = new IntersectionObserver(([e]) => { seen = e.isIntersecting; go(); }, { threshold: .08 }); a.observe(film); b.observe(film); ends(signal, () => { a.disconnect(); b.disconnect(); film.pause(); });
  }
  const map = $('[data-map]');
  if (map) { const io = new IntersectionObserver(([e]) => { if (!e.isIntersecting) return; io.disconnect(); void import('./plan').then((m) => { if (!signal.aborted) void m.plan(map, signal); }); }, { rootMargin: '90% 0px' }); io.observe(map); ends(signal, () => io.disconnect()); }
});

/** Walking in: the doors slide apart as they come into view, then stay behind on both sides while the room opens up. The scroll position is the only clock. */
onPage((signal) => {
  const hall = $('[data-hall]'); if (!hall || !moves()) return; const scene = hall.firstElementChild as HTMLElement, sight = $('[data-sight]', hall)!, doors = $('[data-doors]', hall)!, [l, r] = [...doors.children] as HTMLElement[], low = $('[data-low]', hall)!, tell = $('[data-tell]', hall)!;
  let W = 1, H = 1, top = 0, travel = 1, cur = NaN, goal = 0, raf = 0, last = 0; const fine = matchMedia('(hover:hover) and (pointer:fine)').matches;
  const draw = () => {
    const come = clamp(1 + cur), q = clamp(cur), gap = (W < 700 ? mix(9, 25, ease(come, .30, 1)) : mix(5, 17, ease(come, .30, 1))) * W / 100, near = 1 / (1 - .70 * ease(q, 0, .74)), gone = near * gap > W * .53;
    l.style.transform = `translate3d(${-gap.toFixed(1)}px,0,0)`; r.style.transform = `translate3d(${gap.toFixed(1)}px,0,0)`; doors.style.transform = `scale(${near.toFixed(4)})`; doors.style.visibility = gone ? 'hidden' : 'visible';
    sight.style.transform = `scale(${(1.01 + .10 * ease(q, 0, 1)).toFixed(4)})`; low.style.opacity = (.72 * (1 - ease(q, .04, .56))).toFixed(3); const c = ease(q, .50, .84); tell.style.opacity = c.toFixed(3); tell.style.transform = `translate3d(0,${((1 - c) * 22).toFixed(1)}px,0)`;
  };
  const step = (t: number) => { const dt = since(t, last); last = t; cur += (goal - cur) * (1 - Math.exp(-dt * (fine ? 10 : 22))); if (Math.abs(goal - cur) < .0005) cur = goal; draw(); raf = cur !== goal ? requestAnimationFrame(step) : 0; };
  const aim = () => { const y = scrollY - top; return y < 0 ? Math.max(-1, y / H) : Math.min(1, y / travel); }, read = () => { goal = aim(); if (Number.isNaN(cur) || Math.abs(goal - cur) > .8) { cur = goal; draw(); return; } if (goal !== cur && !raf) { last = performance.now(); raf = requestAnimationFrame(step); } };
  const size = () => { W = scene.clientWidth; H = scene.clientHeight; top = hall.getBoundingClientRect().top + scrollY; travel = Math.max(1, hall.offsetHeight - H); goal = aim(); cur = goal; draw(); };
  size(); const ro = new ResizeObserver(size); ro.observe(document.body); ro.observe(scene); addEventListener('scroll', read, { signal, passive: true }); ends(signal, () => { ro.disconnect(); cancelAnimationFrame(raf); });
});

/** The curtains are drawn back once: by the scroll on the home page, by themselves on the page for groups. */
let drawn = false;
onPage((signal) => {
  const box = $('[data-drape]'); if (!box || !moves()) return; const [l, r] = $$('[data-cloth]', box), full = [2.02, 1.86]; let cur = NaN, goal = 0, raf = 0, last = 0;
  const draw = () => { const k = 1 - cur; l.style.transform = `scaleX(${(1 + (full[0] - 1) * k).toFixed(4)})`; r.style.transform = `scaleX(${(1 + (full[1] - 1) * k).toFixed(4)})`; const off = cur > .999 ? 'hidden' : 'visible'; l.style.visibility = r.style.visibility = off; };
  if (box.dataset.drape === 'load') {
    if (drawn) { cur = 1; draw(); return; } cur = 0; draw(); const pic = $<HTMLImageElement>('img', box)!; void pic.decode().catch(() => {}).then(() => { if (signal.aborted) return; const t0 = performance.now() + 180; const go = (t: number) => { cur = 1 - (1 - clamp((t - t0) / 1500)) ** 3.2; draw(); if (cur < .999) raf = requestAnimationFrame(go); else { cur = 1; draw(); drawn = true; } }; raf = requestAnimationFrame(go); }); ends(signal, () => cancelAnimationFrame(raf)); return;
  }
  let top = 0, H = 1; const aim = () => ease((scrollY + innerHeight * .74 - top) / (innerHeight * .70), 0, 1);
  const step = (t: number) => { const dt = since(t, last); last = t; cur += (goal - cur) * (1 - Math.exp(-dt * 7)); if (Math.abs(goal - cur) < .0006) cur = goal; draw(); if (cur > .98) drawn = true; raf = cur !== goal ? requestAnimationFrame(step) : 0; };
  const read = () => { const y = scrollY - top; if (y < -innerHeight * 1.4 || y > H + innerHeight) { goal = aim(); cur = goal; return; } goal = aim(); if (goal !== cur && !raf) { last = performance.now(); raf = requestAnimationFrame(step); } }, size = () => { top = box.getBoundingClientRect().top + scrollY; H = box.clientHeight; goal = aim(); cur = goal; draw(); };
  size(); const ro = new ResizeObserver(size); ro.observe(document.body); addEventListener('scroll', read, { signal, passive: true }); ends(signal, () => { ro.disconnect(); cancelAnimationFrame(raf); });
});

/** The last table: the scroll carries one pool of light from dish to dish, then lights them all. A pointer may go ahead of it. */
onPage((signal) => {
  const root = $('[data-spread]'); if (!root || !moves()) return; const scene = root.firstElementChild as HTMLElement, cut = $('[data-cut]', root)!, veil = $('[data-veil]', root)!, twig = $('[data-twig]', root)!, names = $$('[data-named]', root), spots = names.map((n) => $('.spot', n)!);
  let top = 0, at: { x: number; y: number; r: number }[] = [], raf = 0, last = 0, over = -1, cur = { x: 0, y: 0, r: 0, o: 0 }, fresh = true, q = -1;
  const LAST = names.length, aim = () => { const k = over >= 0 ? over : q < .30 ? 0 : q < .58 ? 1 : q < .86 ? 2 : LAST, a = at[Math.min(k, LAST - 1)]; return { ...a, k, o: over >= 0 ? 1 : ease(q, -.50, -.10) * (k === LAST ? 0 : 1) }; };
  const draw = () => { veil.style.transform = `translate3d(${cur.x.toFixed(1)}px,${cur.y.toFixed(1)}px,0) scale(${(cur.r / 16).toFixed(3)})`; veil.style.opacity = cur.o.toFixed(3); };
  const step = (t: number) => { const dt = since(t, last); last = t; const a = aim(), k = 1 - Math.exp(-dt * 5.5); cur.x += (a.x - cur.x) * k; cur.y += (a.y - cur.y) * k; cur.r += (a.r - cur.r) * k; cur.o += (a.o - cur.o) * (1 - Math.exp(-dt * 7)); draw(); raf = Math.abs(a.x - cur.x) + Math.abs(a.y - cur.y) + Math.abs(a.r - cur.r) > .6 || Math.abs(a.o - cur.o) > .004 ? requestAnimationFrame(step) : 0; };
  const show = () => { const a = aim(); names.forEach((n, i) => n.classList.toggle('on', q > -.22 && (i === a.k || over === i))); root.classList.toggle('all', a.k === LAST); if (fresh) { cur = { x: a.x, y: a.y, r: a.r, o: a.o }; fresh = false; draw(); } else if (!raf) { last = performance.now(); raf = requestAnimationFrame(step); } };
  const read = () => { const v = (scrollY - top) / (innerHeight * 1.18); if (v < -1.2 && q < -1.2) return; q = v; twig.style.transform = `rotate(${(150 + clamp(q, -1, 1) * 5).toFixed(2)}deg)`; show(); };
  const size = () => { top = root.getBoundingClientRect().top + scrollY; const c = cut.getBoundingClientRect(); at = spots.map((s) => { const b = s.getBoundingClientRect(); return { x: b.left - c.left + b.width / 2, y: b.top - c.top + b.height / 2, r: b.width / 1.72 }; }); fresh = true; read(); show(); };
  size(); const ro = new ResizeObserver(size); ro.observe(document.body); ro.observe(scene); addEventListener('scroll', read, { signal, passive: true });
  names.forEach((n, i) => { n.addEventListener('pointerenter', (e) => { if (e.pointerType === 'mouse') { over = i; show(); } }, { signal }); n.addEventListener('pointerleave', () => { if (over === i) { over = -1; show(); } }, { signal }); n.addEventListener('focus', () => { if (n.matches(':focus-visible')) { over = i; show(); } }, { signal }); n.addEventListener('blur', () => { over = -1; show(); }, { signal }); });
  ends(signal, () => { ro.disconnect(); cancelAnimationFrame(raf); });
});
