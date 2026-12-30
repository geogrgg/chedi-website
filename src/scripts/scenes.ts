/** The scenes after the table: photographs that lie at different depths, the film of the wok, and the map. */
import { $, $$, ends, moves, onPage } from './page'; import { lively, onStill } from './still';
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
    const go = () => { film.muted = true; if (!near || saves || !lively()) { film.pause(); return; } if (!film.childElementCount) { const f = matchMedia('(max-aspect-ratio: 1/1)').matches ? film.dataset.tall! : film.dataset.wide!; for (const [s, t] of [['-av1.mp4', 'video/mp4; codecs="av01.0.08M.08"'], ['.mp4', 'video/mp4; codecs="avc1.640028"']]) film.append(Object.assign(document.createElement('source'), { src: f + s, type: t })); film.load(); } if (seen && !document.hidden) film.play().catch(() => {}); else film.pause(); };
    film.addEventListener('playing', () => film.classList.add('on'), { signal, once: true }); onStill(signal, go);
    const a = new IntersectionObserver(([e]) => { near = e.isIntersecting; go(); }, { rootMargin: '70% 0px' }), b = new IntersectionObserver(([e]) => { seen = e.isIntersecting; go(); }, { threshold: .08 }); a.observe(film); b.observe(film); ends(signal, () => { a.disconnect(); b.disconnect(); film.pause(); });
  }
  const map = $('[data-map]');
  if (map) { const io = new IntersectionObserver(([e]) => { if (!e.isIntersecting) return; io.disconnect(); void import('./plan').then((m) => { if (!signal.aborted) void m.plan(map, signal); }); }, { rootMargin: '90% 0px' }); io.observe(map); ends(signal, () => io.disconnect()); }
});
