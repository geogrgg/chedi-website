/** The menu: which part is being read, the plates next to it, and the row a guest was sent to. */
import { $, $$, clamp, ends, moves, onPage } from './page'; import { rule } from './place';
onPage((signal) => {
  const root = $('[data-menu]'); if (!root) return; const nav = $('[data-parts]', root)!, rail = $('[data-rail]', nav)!, links = $$<HTMLAnchorElement>('[data-part]', nav), parts = links.map((a) => document.getElementById(a.dataset.part!)!), mark = $('[data-mark]', nav)!, tip = $('[data-tip]', nav)!;
  let cur = -1, raf = 0, sent = 0, later = 0;
  const line = () => { const a = links[Math.max(0, cur)], x = a.offsetLeft; mark.style.transform = `translateX(${x}px) scaleX(${a.offsetWidth / 100})`; tip.style.transform = `translateX(${x + a.offsetWidth + 3}px) rotate(32deg)`; if (rail.scrollWidth > rail.clientWidth + 2) rail.scrollTo({ left: x - (rail.clientWidth - a.offsetWidth) / 2, behavior: 'smooth' }); };
  const set = (i: number) => { if (i === cur) return; cur = i; links.forEach((a, j) => { if (j === i) a.setAttribute('aria-current', 'true'); else a.removeAttribute('aria-current'); }); line(); };
  /* The part whose heading was the last to pass under the bar. At the very end of the page it is the last one that can be seen. */
  const read = () => { raf = 0; if (performance.now() < sent) return; const y = nav.getBoundingClientRect().bottom + innerHeight * .16; let i = parts.findLastIndex((p) => p.getBoundingClientRect().top <= y); if (scrollY + innerHeight >= document.documentElement.scrollHeight - 4 && i < parts.length - 1 && parts.at(-1)!.getBoundingClientRect().top < innerHeight) i = parts.length - 1; set(Math.max(0, i)); };
  addEventListener('scroll', () => { raf ||= requestAnimationFrame(read); }, { signal, passive: true }); const ro = new ResizeObserver(() => { read(); line(); }); ro.observe(nav); ends(signal, () => { ro.disconnect(); cancelAnimationFrame(raf); clearTimeout(later); }); read(); void document.fonts.ready.then(() => { if (!signal.aborted) line(); });
  /* The strip and the address speak of the same part. */
  rule.chapter = () => parts[Math.max(0, cur)].id; ends(signal, () => { rule.chapter = null; });
  /* The chosen part is marked at once and stays marked until the page has arrived there, or the guest scrolls on alone. */
  const free = () => { clearTimeout(later); if (sent) { sent = 0; raf ||= requestAnimationFrame(read); } }, there = () => { const y = parts[cur].getBoundingClientRect().top - nav.getBoundingClientRect().bottom; if (y > -90 && y < innerHeight * .16) free(); };
  addEventListener('scrollend', there, { signal }); (['wheel', 'touchmove'] as const).forEach((n) => addEventListener(n, free, { signal, passive: true }));
  nav.addEventListener('click', (e) => { const a = (e.target as Element).closest<HTMLAnchorElement>('[data-part]'); if (!a || e.metaKey || e.ctrlKey || e.shiftKey) return; set(links.indexOf(a)); sent = performance.now() + 1600; clearTimeout(later); later = window.setTimeout(free, 1620); }, { signal, capture: true });
  /* A plate appears with its shadow, its light and its name once the photograph can be shown; without the photograph none of them do. */
  const figs = $$('[data-for]', root); figs.forEach((f) => { const i = $<HTMLImageElement>('img', f)!, come = () => { void i.decode().catch(() => {}).then(() => { if (i.naturalWidth) f.dataset.set = ''; }); }; if (i.complete && i.naturalWidth) come(); else { i.addEventListener('load', come, { signal, once: true }); i.addEventListener('error', () => { f.dataset.gone = ''; }, { signal, once: true }); } });
  /* While the page is scrolled, each plate turns a little on the wood, together with its shadow, as if somebody had just put it down. Only what is in view, one update per frame, and nothing else on the page moves. */
  if (moves()) {
    let tick = 0; const seen = new Set<HTMLElement>(), io = new IntersectionObserver((es) => { es.forEach((e) => { if (e.isIntersecting) seen.add(e.target as HTMLElement); else seen.delete(e.target as HTMLElement); }); ask(); }, { rootMargin: '20% 0px' }), sway = () => { tick = 0; const H = innerHeight; seen.forEach((f) => { const r = f.getBoundingClientRect(), q = clamp((r.top + r.height / 2 - H / 2) / H, -1, 1); f.style.setProperty('--go', q.toFixed(4)); }); }, ask = () => { tick ||= requestAnimationFrame(sway); };
    figs.forEach((f) => io.observe(f)); addEventListener('scroll', ask, { signal, passive: true }); ends(signal, () => { io.disconnect(); cancelAnimationFrame(tick); });
  }
  root.addEventListener('pointerover', (e) => { if (e.pointerType === 'touch') return; const id = (e.target as Element).closest<HTMLElement>('[data-has]')?.id; figs.forEach((f) => f.classList.toggle('near', f.dataset.for === id)); }, { signal, passive: true });
  let row: HTMLElement | null = null; try { row = document.getElementById(decodeURIComponent(location.hash.slice(1))); } catch { /* not an address of ours */ }
  if (row?.classList.contains('dish')) { const r = row; r.classList.add('lit'); const timer = window.setTimeout(() => r.classList.remove('lit'), 2600); ends(signal, () => clearTimeout(timer)); }
});
