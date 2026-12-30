/**
 * From the room to the table in one movement. The scroll position is the only clock, so it runs backwards as
 * well as forwards and can stop anywhere. The photograph brings the guest to the edge of the table; from there the
 * round top itself, wood and stone, turns to face them, and the plates are laid.
 */
import { $, $$, clamp, ease, ends, mix, moves, onPage, since } from './page';
/** Where the table stands in the two photographs: its middle, half its width, all as parts of the picture. */
const SHOT = { wide: { u: .5228, v: .6777, a: .1821 }, tall: { u: .4345, v: .6995, a: .2952 } }, TILT = 68.5, DEPTH = 3.4;
/** What the falling petals need to know: how far the walk has come, how much closer the room is, and where the table stands. */
export const view = { p: 0, far: 1, x: 0, y: 0, a: 1, frame: { x: 0, y: 0, w: 1, h: 1 }, tall: false, cx: 0, cy: 0, d: 1 };
onPage((signal) => {
  view.p = 0; view.far = 1;
  const walk = $('[data-walk]'), html = document.documentElement; if (!walk) return;
  const table = $('[data-table]', walk)!; if (!moves()) { table.classList.add('open'); return; }
  const stage = walk.firstElementChild as HTMLElement, frame = $('[data-frame]', walk)!, room = $('[data-room]', walk)!, set = $('[data-set]', walk)!, glass = $('[data-glass]', walk)!, side = $('[data-side]', walk)!, near = $('[data-near]', walk)!, copy = $('[data-hero]', walk)!, down = $('[data-down]', walk)!, plane = $('[data-plane]', walk)!, words = $('[data-words]', walk)!, bough = $('[data-branch]', walk)!, dishes = $$('[data-dish-at]', walk), glow = $('[data-glow]', walk)!, dusk = $('[data-dusk]', walk)!;
  let W = 1, H = 1, travel = 1, top = 0, g = { x: 0, y: 0, a: 1, w: 1 }, end = { x: 0, y: 0, rw: 1 }, cur = -1, goal = 0, raf = 0, last = 0, open = false, warm = false, mx = 0, my = 0, px = 0, py = 0;
  const fine = matchMedia('(hover:hover) and (pointer:fine)').matches;

  const draw = () => {
    const p = cur, tall = W < H, a1 = tall ? W * .64 : Math.min(W * .43, H * .74), near1 = ease(p, 0, .52), rise = ease(p, .46, 1);
    /* The photograph: a walk towards the table. What stands closer grows faster. */
    const zoom = mix(1, a1 / g.a, near1 ** 1.15) * (1 + rise * .55), y1 = tall ? H * .52 : H * .60, tx = (W / 2 - g.x) * near1, ty = (y1 - g.y) * near1 - rise * H * .16, far = 1 + (zoom - 1) * .5, look = Math.max(0, 1 - p * 5);
    room.style.transform = `translate3d(${(tx * .82 + px * 5 * look).toFixed(2)}px,${(ty * .82 + py * 3 * look).toFixed(2)}px,0) scale(${far.toFixed(4)})`;
    set.style.transform = `translate3d(${(tx - px * 6 * look).toFixed(2)}px,${(ty - py * 4 * look).toFixed(2)}px,0) scale(${(zoom * 1.004).toFixed(4)})`;
    view.p = p; view.far = far; view.x = g.x + tx * .82; view.y = g.y + ty * .82; view.a = g.a * zoom; const gone = 1 - ease(p, .60, .80); const left = 1 - ease(p, .56, .72), up = 1 - ease(p, .38, .47); room.style.opacity = gone.toFixed(3); set.style.opacity = left.toFixed(3); set.style.visibility = left ? 'visible' : 'hidden'; glass.style.opacity = up.toFixed(3); glass.style.visibility = up && left ? 'visible' : 'hidden'; frame.style.visibility = p > .82 ? 'hidden' : 'visible';
    near.style.transform = `translate3d(${(near1 * W * .5 - px * 26 * look).toFixed(1)}px,${(near1 * H * .42 - py * 18 * look).toFixed(1)}px,0) scale(${(1 + near1 * 1.5).toFixed(3)})`; near.style.opacity = (1 - ease(p, .22, .44)).toFixed(3); near.style.visibility = p > .45 ? 'hidden' : 'visible';
    const text = 1 - ease(p, .02, .17); copy.style.opacity = text.toFixed(3); copy.style.transform = `translate3d(0,${(-(1 - text) * 34).toFixed(1)}px,0)`; copy.toggleAttribute('inert', text < .1); copy.style.visibility = down.style.visibility = text < .01 ? 'hidden' : 'visible'; down.style.opacity = text.toFixed(3);
    /* The same round top, first exactly as the photograph shows it and then turning until we look straight down on it. */
    /* It is there, unseen, a little earlier, so that the pictures are ready when it is needed. */
    const lay = ease(p, .40, .52), soon = lay || p > .30 || warm; plane.style.visibility = soon ? 'visible' : 'hidden'; if (soon) {
      const a = g.a * mix(1, a1 / g.a, near1 ** 1.15), r0 = a / 1.0397, tilt = TILT * (1 - ease(p, .455, .91)), k0 = r0 / end.rw, k = mix(k0, 1, ease(p, .46, 1)), r = k * end.rw, q = ease(p, .46, 1), cy0 = (g.y + (y1 - g.y) * near1) - r0 * .1083, x = mix(W / 2, end.x, q), y = mix(cy0, end.y, q);
      plane.style.opacity = Math.max(.002, lay).toFixed(3); plane.style.transform = `translate3d(${(x - end.x).toFixed(2)}px,${(y - end.y).toFixed(2)}px,0) perspective(${(DEPTH * r).toFixed(1)}px) rotateX(${tilt.toFixed(3)}deg) scale(${k.toFixed(4)})`; side.style.transform = `translateY(${(end.rw * .022 * Math.min(6, Math.tan(tilt * Math.PI / 180))).toFixed(2)}px)`; }
    dishes.forEach((d) => { const t = ease(p, .585 + Number(d.style.getPropertyValue('--n')) * .022, .735 + Number(d.style.getPropertyValue('--n')) * .030); d.style.setProperty('--in', t.toFixed(3)); });
    glow.style.opacity = ease(p, .44, .74).toFixed(3); dusk.style.opacity = ease(p, .47, .92).toFixed(3); table.style.setProperty('--end', ease(p, .62, .95).toFixed(3)); const b = ease(p, .70, .96); bough.style.opacity = ease(p, .70, .82).toFixed(3); bough.style.transform = `translate3d(${((1 - b) * W * .10).toFixed(1)}px,${((b - 1) * H * .16).toFixed(1)}px,0) rotate(${((1 - b) * 7).toFixed(2)}deg)`; const c = ease(p, .9, .995); words.style.opacity = c.toFixed(3); words.style.transform = `translate3d(0,${((1 - c) * 14).toFixed(1)}px,0)`;
    html.classList.toggle('past', p > .1); const now = p > .93; if (now !== open) { open = now; table.classList.toggle('open', open); if (open) table.dispatchEvent(new Event('table-open')); }
  };
  const step = (t: number) => { const dt = since(t, last); last = t; cur += (goal - cur) * (1 - Math.exp(-dt * (fine ? 9 : 20))); px += (mx - px) * (1 - Math.exp(-dt * 4)); py += (my - py) * (1 - Math.exp(-dt * 4)); if (Math.abs(goal - cur) < .0004) cur = goal; draw(); raf = cur !== goal || (cur < .2 && Math.abs(mx - px) + Math.abs(my - py) > .004) ? requestAnimationFrame(step) : 0; };
  const run = () => { if (!raf) { last = performance.now(); raf = requestAnimationFrame(step); } };
  const read = () => { goal = clamp((scrollY - top) / travel); if (goal !== cur) run(); };
  const size = () => {
    W = stage.clientWidth; H = stage.clientHeight; const r = walk.getBoundingClientRect(); top = r.top + scrollY; travel = Math.max(1, walk.offsetHeight - H); const s = SHOT[frame.offsetWidth > frame.offsetHeight ? 'wide' : 'tall'], b = { x: frame.offsetLeft, y: frame.offsetTop, w: frame.offsetWidth, h: frame.offsetHeight };
    g = { x: b.x + s.u * b.w, y: b.y + s.v * b.h, a: s.a * b.w, w: b.x }; [room, set].forEach((e) => { e.style.transformOrigin = `${(s.u * 100).toFixed(2)}% ${(s.v * 100).toFixed(2)}%`; });
    view.frame = b; view.tall = s === SHOT.tall; view.cx = plane.offsetLeft + plane.offsetWidth / 2; view.cy = plane.offsetTop + plane.offsetHeight / 2; view.d = plane.offsetWidth;
    end = { x: plane.offsetLeft + plane.offsetWidth / 2, y: plane.offsetTop + plane.offsetHeight / 2, rw: $('[data-wood]', plane)!.offsetWidth / 2 }; goal = clamp((scrollY - top) / travel); if (cur < 0) cur = goal; draw(); };
  size(); const ro = new ResizeObserver(size); ro.observe(stage); addEventListener('scroll', read, { signal, passive: true }); read(); ends(signal, () => { ro.disconnect(); cancelAnimationFrame(raf); html.classList.remove('past'); });
  /* As soon as the first picture stands and the page is quiet, the table is prepared out of sight. */
  const ready = window.setTimeout(() => { void Promise.allSettled($$<HTMLImageElement>('img', plane).map((i) => i.decode())).then(() => { if (signal.aborted) return; warm = true; run(); window.setTimeout(() => { warm = false; if (!signal.aborted) run(); }, 500); }); }, 900); ends(signal, () => clearTimeout(ready));
  /* After a jump, for example back from the menu, there is nothing to walk through. */
  requestAnimationFrame(() => { goal = clamp((scrollY - top) / travel); if (Math.abs(goal - cur) > .5) { cur = goal; draw(); } });
  if (fine) addEventListener('pointermove', (e) => { mx = (e.clientX / innerWidth) * 2 - 1; my = (e.clientY / innerHeight) * 2 - 1; if (cur < .2) run(); }, { signal, passive: true });
  table.addEventListener('focusin', () => { if (goal < .95 && table.matches(':focus-within') && document.activeElement?.matches(':focus-visible')) scrollTo({ top: top + travel, behavior: 'smooth' }); }, { signal });
});
