/** The map of the Old Town: one drawing, moved and enlarged by hand, with the wheel and Ctrl, or with the buttons. */
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
export async function plan(box: HTMLElement) {
  const r = await fetch('/map/vanalinn.svg').catch(() => null); if (!r?.ok) return; const doc = new DOMParser().parseFromString(await r.text(), 'image/svg+xml'); const svg = document.adoptNode(doc.documentElement) as unknown as SVGSVGElement;
  svg.classList.add('ground'); svg.setAttribute('aria-hidden', 'true'); svg.removeAttribute('width'); svg.removeAttribute('height'); box.prepend(svg);
  const tags = [...box.querySelectorAll<HTMLElement>('[data-at]')].map((e) => ({ e, p: e.dataset.at!.split(' ').map(Number) })), [hx, hy] = box.dataset.c!.split(' ').map(Number);
  let x = hx, y = hy, z = 1, raf = 0; const goal = { x, y, z };
  const unit = (q = z) => (box.clientWidth < 700 ? 1.12 : 1.02) * q;
  const draw = () => { const W = box.clientWidth, H = box.clientHeight, u = unit(); svg.setAttribute('viewBox', `${x - (W * u) / 2} ${y - (H * u) / 2} ${W * u} ${H * u}`); for (const { e, p } of tags) { const st = e.classList.contains('st'); e.style.transform = `translate(${((p[0] - x) / u + W / 2).toFixed(1)}px,${((p[1] - y) / u + H / 2).toFixed(1)}px)${e.classList.contains('pin') ? '' : ` translate(-50%,-50%)${st ? ' rotate(var(--r))' : ''}`}`; if (st) e.style.opacity = u > 1.5 ? '0' : '1'; } };
  const run = () => { cancelAnimationFrame(raf); const f = () => { const k = calm ? 1 : .2; x += (goal.x - x) * k; y += (goal.y - y) * k; z += (goal.z - z) * k; draw(); if (Math.abs(goal.x - x) + Math.abs(goal.y - y) > .4 || Math.abs(goal.z - z) > .002) raf = requestAnimationFrame(f); }; raf = requestAnimationFrame(f); };
  const lim = () => { goal.z = Math.min(2, Math.max(.34, goal.z)); goal.x = Math.min(2900, Math.max(170, goal.x)); goal.y = Math.min(2160, Math.max(140, goal.y)); };
  const zoom = (k: number, px = box.clientWidth / 2, py = box.clientHeight / 2) => { const u = unit(goal.z), a = goal.x + (px - box.clientWidth / 2) * u, b = goal.y + (py - box.clientHeight / 2) * u, was = goal.z; goal.z *= k; lim(); const q = goal.z / was; goal.x = a - (a - goal.x) * q; goal.y = b - (b - goal.y) * q; lim(); run(); };
  box.querySelectorAll<HTMLElement>('[data-zoom]').forEach((b) => b.addEventListener('click', () => zoom(Number(b.dataset.zoom))));
  const pts = new Map<number, { x: number; y: number }>(); let gap = 0;
  box.addEventListener('pointerdown', (e) => { if ((e.target as Element).closest('a,button')) return; pts.set(e.pointerId, { x: e.clientX, y: e.clientY }); if (e.pointerType === 'mouse' || pts.size > 1) box.setPointerCapture(e.pointerId); box.classList.add('held'); gap = 0; });
  box.addEventListener('pointermove', (e) => { const p = pts.get(e.pointerId); if (!p) return; const dx = e.clientX - p.x, dy = e.clientY - p.y; p.x = e.clientX; p.y = e.clientY; const u = unit(goal.z); if (pts.size === 1) { goal.x -= dx * u; if (e.pointerType === 'mouse') goal.y -= dy * u; lim(); x = goal.x; y = goal.y; cancelAnimationFrame(raf); draw(); } else { const [a, b] = [...pts.values()], d = Math.hypot(a.x - b.x, a.y - b.y), q = box.getBoundingClientRect(); goal.x -= (dx * u) / 2; goal.y -= (dy * u) / 2; if (gap) zoom(gap / d, (a.x + b.x) / 2 - q.left, (a.y + b.y) / 2 - q.top); gap = d; run(); } });
  const up = (e: PointerEvent) => { pts.delete(e.pointerId); gap = 0; if (!pts.size) box.classList.remove('held'); }; (['pointerup', 'pointercancel', 'lostpointercapture'] as const).forEach((n) => box.addEventListener(n, up));
  box.addEventListener('touchmove', (e) => { if (e.touches.length > 1) e.preventDefault(); }, { passive: false });
  box.addEventListener('wheel', (e) => { if (!e.ctrlKey && !e.metaKey) return; e.preventDefault(); const q = box.getBoundingClientRect(); zoom(Math.exp(e.deltaY * .008), e.clientX - q.left, e.clientY - q.top); }, { passive: false });
  new ResizeObserver(draw).observe(box); draw();
}
