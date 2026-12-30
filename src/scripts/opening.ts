/**
 * From the room to the table. The scroll position is the only clock, so it runs backwards as well as forwards and can stop
 * anywhere. The photograph stays one picture: the guest walks up to the cherry tree, its boughs pass on both sides, and behind
 * them lies the table. The photograph is never enlarged beyond what it really shows; the sharp boughs in front carry the rest of the way.
 */
import { $, $$, clamp, ease, ends, mix, moves, onPage, since } from './page'; import { ENTER, REST, TURN } from '../data/walk';
/** Where the crown of the tree stands in the two photographs, as parts of the picture: the guest walks towards it. */
const TREE = { wide: { u: .700, v: .300 }, tall: { u: .640, v: .400 } };
/** What the petals and the table need to know: how far the walk has come, and where everything stands. */
export const view = { p: 0, far: 1, x: 0, y: 0, frame: { x: 0, y: 0, w: 1, h: 1 }, tall: false, cx: 0, cy: 0, d: 1, top: 0, travel: 1 };
/* What the phone's own bars cover. Browsers inside other apps do not always tell the style sheet, so it is measured as well. */
let wide = 0; const bars = () => { if (innerWidth === wide) return; wide = innerWidth; const s = $('[data-stage]') ?? document.documentElement, e = document.createElement('i'); e.style.cssText = 'position:fixed;top:0;visibility:hidden;height:calc(100*var(--l))'; s.append(e); document.documentElement.style.setProperty('--seen', `${clamp(e.offsetHeight - innerHeight, 0, 190)}px`); e.remove(); }; addEventListener('resize', bars, { passive: true });
onPage((signal) => {
  /* A decoration that did not arrive leaves nothing behind. */
  document.querySelectorAll<HTMLImageElement>('[data-near] img,[data-pass] img').forEach((i) => { const gone = () => { i.style.visibility = 'hidden'; }; if (i.complete && !i.naturalWidth && i.currentSrc) gone(); else i.addEventListener('error', gone, { signal, once: true }); });
  view.p = 0; view.far = 1; bars();
  const walk = $('[data-walk]'), html = document.documentElement; if (!walk) return;
  const table = $('[data-table]', walk)!; if (!moves()) { table.classList.add('open'); return; }
  const stage = walk.firstElementChild as HTMLElement, frame = $('[data-frame]', walk)!, room = $('[data-room]', walk)!, near = $('[data-near]', walk)!, copy = $('[data-hero]', walk)!, down = $('[data-down]', walk)!, plane = $('[data-plane]', walk)!, words = $('[data-words]', walk)!, bough = $('[data-branch]', walk)!;
  const pass = $$('[data-bough]', walk).map((e) => { const [x, y, dx, dy, r, a, b] = e.dataset.bough!.split(' ').map(Number); return { e, x, y, dx, dy, r, a, b }; });
  const ALL = ENTER + TURN + REST; let W = 1, H = 1, travel = 1, top = 0, g = { x: 0, y: 0 }, cur = -1, goal = 0, raf = 0, last = 0, open = false, warm = false, mx = 0, my = 0, px = 0, py = 0;
  const fine = matchMedia('(hover:hover) and (pointer:fine)').matches, hide = (e: HTMLElement, v: number) => { e.style.opacity = v.toFixed(3); e.style.visibility = v < .004 ? 'hidden' : 'visible'; };

  const draw = () => {
    const p = cur, look = Math.max(0, 1 - p * 5), step = ease(p, 0, .66) ** 1.25;
    /* One photograph, one movement: towards the blossoms. */
    const far = mix(1, 1.62, step), tx = (W * .5 - g.x) * step * .8, ty = (H * .46 - g.y) * step * .8;
    room.style.transform = `translate3d(${(tx + px * 7 * look).toFixed(2)}px,${(ty + py * 5 * look).toFixed(2)}px,0) scale(${far.toFixed(4)})`; view.p = p; view.far = far; view.x = g.x + tx; view.y = g.y + ty; hide(frame, 1 - ease(p, .40, .58));
    near.style.transform = `translate3d(${(step * W * .8 - px * 26 * look).toFixed(1)}px,${(step * H * .5 - py * 18 * look).toFixed(1)}px,0) scale(${(1 + step * .9).toFixed(3)})`; hide(near, 1 - ease(p, .22, .46));
    const text = 1 - ease(p, .02, .17); hide(copy, text); hide(down, text); copy.style.transform = `translate3d(0,${(-(1 - text) * 34).toFixed(1)}px,0)`; copy.toggleAttribute('inert', text < .1);
    /* The boughs grow out of the picture and pass close by on every side. */
    for (const b of pass) { const t = (p - b.a) / (b.b - b.a); if (t <= 0 || t >= 1) { hide(b.e, 0); continue; } const q = t * t * (1.6 - .6 * t), size = W < H ? .80 : W / 1400; b.e.style.transform = `translate3d(${(W * (b.x + b.dx * q) / 100).toFixed(1)}px,${(H * (b.y + b.dy * q) / 100).toFixed(1)}px,0) rotate(${(b.r + (b.dx > 0 ? 14 : -14) * q).toFixed(2)}deg) scale(${((.46 + 1.75 * q) * size).toFixed(3)})`; hide(b.e, ease(t, 0, .24) * (1 - ease(t, .80, 1))); }
    /* The table is already there when the blossoms part. */
    const lay = ease(p, .55, .70), come = ease(p, .44, 1); plane.style.visibility = lay || p > .30 || warm ? 'visible' : 'hidden'; plane.style.opacity = Math.max(.002, lay).toFixed(3); plane.style.transform = `scale(${mix(1.32, 1, come).toFixed(4)})`;
    const b = ease(p, .60, .98); bough.style.opacity = ease(p, .62, .76).toFixed(3); bough.style.transform = `translate3d(${((1 - b) * W * .10).toFixed(1)}px,${((b - 1) * H * .16).toFixed(1)}px,0) rotate(${((1 - b) * 7).toFixed(2)}deg) scale(${mix(1.35, 1, b).toFixed(3)})`;
    const c = ease(p, .66, .82); words.style.opacity = c.toFixed(3); words.style.transform = `translate3d(0,${((1 - c) * 14).toFixed(1)}px,0)`;
    const now = p > .74; if (now !== open) { open = now; table.classList.toggle('open', open); }
  };
  const step = (t: number) => { const dt = since(t, last, .16); last = t; if (Math.abs(goal - cur) > .7) cur = goal; cur += (goal - cur) * (1 - Math.exp(-dt * (fine ? 13 : 24))); px += (mx - px) * (1 - Math.exp(-dt * 4)); py += (my - py) * (1 - Math.exp(-dt * 4)); if (Math.abs(goal - cur) < .0004) cur = goal; draw(); raf = cur !== goal || (cur < .2 && Math.abs(mx - px) + Math.abs(my - py) > .004) ? requestAnimationFrame(step) : 0; };
  const run = () => { if (!raf) { last = performance.now(); raf = requestAnimationFrame(step); } };
  const where = () => { goal = clamp((scrollY - top) / travel * ALL / ENTER); };
  /* The header's booking button answers to the scroll itself, so that one of the two buttons is always there. */
  const header = () => html.classList.toggle('past', goal > .04);
  const read = () => { where(); header(); if (goal !== cur) run(); };
  const size = () => {
    W = stage.clientWidth; H = stage.clientHeight; top = walk.getBoundingClientRect().top + scrollY; travel = Math.max(1, walk.offsetHeight - H); view.top = top; view.travel = travel; const b = { x: frame.offsetLeft, y: frame.offsetTop, w: frame.offsetWidth, h: frame.offsetHeight }, s = TREE[b.w > b.h ? 'wide' : 'tall'];
    g = { x: b.x + s.u * b.w, y: b.y + s.v * b.h }; room.style.transformOrigin = `${s.u * 100}% ${s.v * 100}%`; view.frame = b; view.tall = s === TREE.tall; view.cx = plane.offsetLeft + plane.offsetWidth / 2; view.cy = plane.offsetTop + plane.offsetHeight / 2; view.d = plane.offsetWidth; where(); header(); if (cur < 0) cur = goal; draw(); };
  size(); const ro = new ResizeObserver(size); ro.observe(stage); addEventListener('scroll', read, { signal, passive: true }); ends(signal, () => { ro.disconnect(); cancelAnimationFrame(raf); html.classList.remove('past'); });
  /* First the opening picture; the boughs of the way through it are fetched when it stands. */
  void $<HTMLImageElement>('img', frame)!.decode().catch(() => {}).then(() => { window.setTimeout(() => stage.classList.add('near-by'), cur > .02 ? 0 : 350); });
  /* The walk brings the photograph closer, so its larger size follows when the page is quiet. The first one stays until the other is there. */
  const large = window.setTimeout(() => $$('source,img', frame).forEach((s) => { s.setAttribute('sizes', s.getAttribute('sizes')!.replace(/(\d+)(vw|vh)/g, (_, n, u) => `${Math.round(n * (s.dataset.big ? 1 : 1.5))}${u}`)); s.dataset.big = ''; }), 1600); ends(signal, () => clearTimeout(large));
  /* As soon as the first picture stands and the page is quiet, the table is prepared out of sight. */
  const ready = window.setTimeout(() => { void Promise.allSettled([...$$<HTMLImageElement>('img', plane), ...$$<HTMLImageElement>('[data-pass] img', walk)].map((i) => i.decode())).then(() => { if (signal.aborted) return; warm = true; run(); window.setTimeout(() => { warm = false; if (!signal.aborted) run(); }, 500); }); }, 900); ends(signal, () => clearTimeout(ready));
  /* After a jump, for example back from the menu, there is nothing to walk through. */
  requestAnimationFrame(() => { where(); if (Math.abs(goal - cur) > .5) { cur = goal; draw(); } });
  if (fine) addEventListener('pointermove', (e) => { mx = (e.clientX / innerWidth) * 2 - 1; my = (e.clientY / innerHeight) * 2 - 1; if (cur < .2) run(); }, { signal, passive: true });
  table.addEventListener('focusin', () => { if (goal < .95 && table.matches(':focus-within') && document.activeElement?.matches(':focus-visible')) scrollTo({ top: top + travel * (ENTER + 2) / ALL, behavior: 'smooth' }); }, { signal });
});
