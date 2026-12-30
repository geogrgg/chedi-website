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
  if (map) { const io = new IntersectionObserver(([e]) => { if (!e.isIntersecting) return; io.disconnect(); void import('./plan').then((m) => { if (!signal.aborted) void m.plan(map, signal); }); }, { rootMargin: '260% 0px' }); io.observe(map); ends(signal, () => io.disconnect()); }
});

/** Walking in: the doorway grows and passes on every side while the room behind it comes closer more slowly, as things farther away do. The scroll position is the only clock. */
onPage((signal) => {
  const hall = $('[data-hall]'); if (!hall || !moves()) return; const scene = hall.firstElementChild as HTMLElement, sight = $('[data-sight]', hall)!, door = $('[data-door]', hall)!, low = $('[data-low]', hall)!, tell = $('[data-tell]', hall)!;
  let W = 1, H = 1, top = 0, travel = 1, most = 3, from = .7, cur = NaN, goal = 0, raf = 0, last = 0; const fine = matchMedia('(hover:hover) and (pointer:fine)').matches;
  const draw = () => {
    const come = clamp(1 + cur), q = clamp(cur), k = ease(q, 0, .78), near = mix(.94, 1, ease(come, .2, 1)) * Math.pow(most, k), gone = q > .775;
    door.style.transform = `scale(${near.toFixed(4)})`; door.style.visibility = gone ? 'hidden' : 'visible'; sight.style.transform = `scale(${(mix(from, 1, ease(q, 0, .80)) + .05 * ease(q, .7, 1)).toFixed(4)})`;
    low.style.opacity = (.62 * (1 - ease(q, .0, .5))).toFixed(3); const c = ease(q, .42, .70); tell.style.opacity = c.toFixed(3); tell.style.transform = `translate3d(0,${((1 - c) * 18).toFixed(1)}px,0)`;
  };
  const step = (t: number) => { const dt = since(t, last); last = t; cur += (goal - cur) * (1 - Math.exp(-dt * (fine ? 11 : 22))); if (Math.abs(goal - cur) < .0005) cur = goal; draw(); raf = cur !== goal ? requestAnimationFrame(step) : 0; };
  const aim = () => { const y = scrollY - top; return y < 0 ? Math.max(-1, y / H) : Math.min(1, y / travel); }, read = () => { goal = aim(); if (Number.isNaN(cur) || Math.abs(goal - cur) > .8) { cur = goal; draw(); return; } if (goal !== cur && !raf) { last = performance.now(); raf = requestAnimationFrame(step); } };
  /* How far the doorway has to grow until its opening is larger than the screen, and how small the room may be behind it at first. */
  const size = () => { W = scene.clientWidth; H = scene.clientHeight; const w = door.offsetWidth, h = door.offsetHeight; if (w) { most = Math.max(W * .5 / (w * .1385), H * .44 / (h * .315), H * .56 / (h * .320)) * 1.05; from = clamp(Math.max(w * .285 / W, h * .68 / H) * 1.06, .66, 1); } top = hall.getBoundingClientRect().top + scrollY; travel = Math.max(1, hall.offsetHeight - H); goal = aim(); cur = goal; draw(); };
  size(); const ro = new ResizeObserver(size); ro.observe(document.body); ro.observe(scene); addEventListener('scroll', read, { signal, passive: true }); ends(signal, () => { ro.disconnect(); cancelAnimationFrame(raf); });
});

/** The curtains are drawn back once: by the scroll on the home page, by themselves on the page for groups. */
let drawn = false;
onPage((signal) => {
  const box = $('[data-drape]'); if (!box || !moves()) return; const [l, r] = $$('[data-cloth]', box); let cur = NaN, goal = 0, raf = 0, last = 0;
  const draw = () => { const k = 1 - cur; l.style.transform = `translate3d(${(56 * k).toFixed(3)}%,0,0)`; r.style.transform = `translate3d(${(-56 * k).toFixed(3)}%,0,0)`; const off = cur > .999 ? 'hidden' : 'visible'; l.style.visibility = r.style.visibility = off; };
  if (box.dataset.drape === 'load') {
    if (drawn) { cur = 1; draw(); return; } cur = 0; draw(); const pic = $<HTMLImageElement>('img', box)!; void pic.decode().catch(() => {}).then(() => { if (signal.aborted) return; let t0 = 0; const go = (t: number) => { t0 ||= t + 140; cur = 1 - (1 - clamp((t - t0) / 1300)) ** 3.2; draw(); if (cur < .999) raf = requestAnimationFrame(go); else { cur = 1; draw(); drawn = true; } }; raf = requestAnimationFrame(go); }); ends(signal, () => cancelAnimationFrame(raf)); return;
  }
  let top = 0, H = 1; const aim = () => ease((scrollY + innerHeight * .74 - top) / (innerHeight * .70), 0, 1);
  const step = (t: number) => { const dt = since(t, last); last = t; cur += (goal - cur) * (1 - Math.exp(-dt * 7)); if (Math.abs(goal - cur) < .0006) cur = goal; draw(); if (cur > .98) drawn = true; raf = cur !== goal ? requestAnimationFrame(step) : 0; };
  const read = () => { const y = scrollY - top; if (y < -innerHeight * 1.4 || y > H + innerHeight) { goal = aim(); cur = goal; return; } goal = aim(); if (goal !== cur && !raf) { last = performance.now(); raf = requestAnimationFrame(step); } }, size = () => { top = box.getBoundingClientRect().top + scrollY; H = box.clientHeight; goal = aim(); cur = goal; draw(); };
  size(); const ro = new ResizeObserver(size); ro.observe(document.body); addEventListener('scroll', read, { signal, passive: true }); ends(signal, () => { ro.disconnect(); cancelAnimationFrame(raf); });
});

/**
 * The last table. The scroll takes the eye from dish to dish and in the end back to the whole table: 0 to .25 the octopus, to .5 the tuna salsa, to .75 the prawns, then everything.
 * The camera comes from the picture itself, from where each dish lies in it, so the light, the dish and the words always belong together, on every screen.
 */
onPage((signal) => {
  const root = $('[data-spread]'); if (!root || !moves()) return; const scene = root.firstElementChild as HTMLElement, cut = $('[data-cut]', root)!, veil = $('[data-veil]', root)!, named = $$('[data-named]', root), words = $$('[data-focus] li', root), N = named.length;
  type Shot = { x: number; y: number; k: number }; let W = 1, H = 1, top = 0, travel = 1, cw = 1, ch = 1, ox = 0, oy = 0, fx = 0, fy = 0, light = 1, shots: Shot[] = [], cur = NaN, goal = 0, raf = 0, last = 0, on = -2, whole = false; const fine = matchMedia('(hover:hover) and (pointer:fine)').matches;
  const draw = () => {
    /* Each part rests on its dish and then moves on. */
    const s = clamp(cur) * (N + 1), i = Math.min(N, Math.floor(s)), f = i < N ? ease(s - i, .56, 1) : 0, a = shots[i], b = shots[Math.min(N, i + 1)], arc = i < N - 1 ? 1 - .10 * Math.sin(Math.PI * f) : 1, k = mix(a.k, b.k, f) * arc, x = mix(a.x, b.x, f), y = mix(a.y, b.y, f), px = i < N - 1 ? fx : i === N - 1 ? mix(fx, W / 2, f) : W / 2, py = i < N - 1 ? fy : i === N - 1 ? mix(fy, H / 2, f) : H / 2;
    /* On a single dish the edges of the photograph fade into the dark, so it may stand anywhere; the whole table fills the screen. */
    const tx = px - ox - x * k, ty = py - oy - y * k; cut.style.transform = `translate3d(${tx.toFixed(1)}px,${ty.toFixed(1)}px,0) scale(${k.toFixed(4)})`;
    const end = i === N ? 1 : i === N - 1 ? f : 0; cut.style.setProperty('--edge', (1 - end).toFixed(3)); const dim = (1 - .45 * Math.sin(Math.PI * (i < N - 1 ? f : 0))) * (1 - end); veil.style.transform = `translate3d(${(ox + tx + x * k).toFixed(1)}px,${(oy + ty + y * k).toFixed(1)}px,0) scale(${(light * k / a.k).toFixed(3)})`; veil.style.opacity = dim.toFixed(3);
    words.forEach((w, j) => { const d = j === i ? 1 - ease(f, .04, .34) : j === i + 1 ? ease(f, .62, .96) : 0; w.style.opacity = d.toFixed(3); w.style.visibility = d < .01 ? 'hidden' : 'visible'; w.style.translate = `0 ${((j === i ? -16 : 16) * (1 - d)).toFixed(1)}px`; });
    const all = end > .82, now = all ? N : f > .5 ? i + 1 : i; if (now !== on || all !== whole) { on = now; whole = all; root.classList.toggle('all', all); root.dataset.now = String(now); words.forEach((w, j) => w.toggleAttribute('inert', all || j !== now)); named.forEach((n) => n.toggleAttribute('inert', !all)); }
  };
  const step = (t: number) => { const dt = since(t, last); last = t; cur += (goal - cur) * (1 - Math.exp(-dt * (fine ? 11 : 22))); if (Math.abs(goal - cur) < .0005) cur = goal; draw(); raf = cur !== goal ? requestAnimationFrame(step) : 0; };
  const read = () => { goal = clamp((scrollY - top) / travel); if (Number.isNaN(cur) || Math.abs(goal - cur) > .7) { cur = goal; draw(); return; } if (goal !== cur && !raf) { last = performance.now(); raf = requestAnimationFrame(step); } };
  const size = () => {
    W = scene.clientWidth; H = scene.clientHeight; cw = cut.offsetWidth; ch = cut.offsetHeight; ox = cut.offsetLeft; oy = cut.offsetTop; const tall = W < H, land = !tall && H < 520; fx = tall ? W * .5 : W * (land ? .70 : .68); fy = tall ? H * .37 : H * .53; const want = tall ? Math.min(W * .86, H * .50) : Math.min(H * .74, W * .46);
    shots = named.map((n) => { const [u, v, r] = (tall ? n.dataset.tall! : n.dataset.wide!).split(' ').map(Number), k = clamp(want / (2 * r * cw), 1.05, 1.9); return { x: u * cw, y: v * ch, k }; }); const small = tall && W < 600 ? Math.min(1, Math.max(.92, W / cw * 1.01)) : 1, half = W / 2 / small; shots.push({ x: tall ? clamp(cw * .49, half, Math.max(half, cw - half)) : W / 2 - ox, y: tall ? ch / 2 : H / 2 - oy, k: small }); light = Math.max(W, H) / 200 * (tall ? 3.1 : 2.7);
    top = root.getBoundingClientRect().top + scrollY; travel = Math.max(1, root.offsetHeight - H); goal = clamp((scrollY - top) / travel); cur = goal; draw();
  };
  size(); const ro = new ResizeObserver(size); ro.observe(document.body); ro.observe(scene); addEventListener('scroll', read, { signal, passive: true }); ends(signal, () => { ro.disconnect(); cancelAnimationFrame(raf); });
});
