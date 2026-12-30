/**
 * The sharing table. One angle is the truth: the stone, the plates and the words all follow from it, whether the scroll, a hand or a button turns it.
 * The surface stays under the finger while it is held and comes to rest softly when it is let go. Nothing is
 * measured while it moves, nothing is drawn while it stands still, and the page itself always scrolls past it.
 */
import { $, $$, clamp, ease, ends, moves, onPage, since } from './page'; import { chosen } from './place'; import { view } from './opening';
const RAD = Math.PI / 180, OMEGA = 9.6, DAMP = .94;
type Plate = { id: string; li: HTMLElement; box: HTMLElement; food: HTMLElement; shade: HTMLElement; tall: number; turn: number };
/** Where the stone stands now, for the petals that lie on it. */
export const stand = { angle: 0, held: false };
onPage((signal) => {
  const root = $('[data-table]'); if (!root) return; const plane = $('[data-plane]', root)!, stone = $('[data-stone]', root)!, words = $('[data-words]', root)!, say = $('[data-say]', root)!;
  const plates: Plate[] = $$('[data-dish-at]', root).map((box) => ({ id: box.dataset.dishAt!, li: $(`[data-words] [data-id="${box.dataset.dishAt}"]`, root)!, box, food: $('[data-food]', box)!, shade: $('[data-shade]', box)!, tall: Number(box.dataset.tall), turn: Number(box.dataset.turnBy) })), N = plates.length, STEP = 360 / N;
  let D = 1, R = 1, cx = 0, cy = 0, angle = 0, speed = 0, goal = 0, raf = 0, last = 0, shown = -1, held = false, asked = false, base = 0, rest = 0;
  const wrap = (i: number) => ((i % N) + N) % N, aim = () => wrap(Math.round(-goal / STEP));

  const draw = () => {
    stand.angle = angle; stand.held = held; stone.style.transform = `rotate(${angle.toFixed(3)}deg)`;
    plates.forEach((p, i) => {
      const a = angle + i * STEP, d = Math.abs(((a % 360) + 540) % 360 - 180), s = 1 + .13 * Math.exp(-((d / 27) ** 2)), x = Math.sin(a * RAD) * R, y = -Math.cos(a * RAD) * R;
      p.box.style.transform = `translate3d(${x.toFixed(2)}px,${y.toFixed(2)}px,0)`; p.food.style.transform = `rotate(${a.toFixed(3)}deg) scale(${s.toFixed(4)})`;
      /* The lamp does not turn with the table, so the shadow always falls to the same side. */
      p.shade.style.transform = `translate(${(D * p.tall * .030 * s).toFixed(2)}px,${(D * p.tall * .056 * s).toFixed(2)}px) rotate(${(a + p.turn).toFixed(3)}deg) scale(${s.toFixed(4)})`;
    });
  };
  /* Name, description, price and link change together, as one record. */
  const tell = (i: number) => { if (i === shown) return; shown = i; plates.forEach((p, j) => { p.li.classList.toggle('on', j === i); p.li.toggleAttribute('inert', j !== i); p.food.toggleAttribute('data-now', j === i); if (j === i) p.food.dataset.plate = p.id; else delete p.food.dataset.plate; }); chosen.dish = plates[i].id; };
  /* The words belong to the dish that is nearest to the front. They thin out only while two dishes are equally far away, so the middle of the table is never empty for long. */
  const list = $('ul', words)!, text = () => { const k = Math.round(-angle / STEP); tell(wrap(k)); list.style.opacity = (1 - ease(Math.abs(angle + k * STEP) / STEP, .20, .47)).toFixed(3); };
  const done = () => { if (!asked) return; asked = false; const li = plates[shown].li; say.textContent = `${$('h3', li)!.textContent}, ${$('.num', li)!.textContent}`; };
  const step = (now: number) => {
    const dt = since(now, last, .034); last = now;
    if (!held) { const n = 2; for (let k = 0; k < n; k++) { const h = dt / n; speed += (-OMEGA * OMEGA * (angle - goal) - 2 * DAMP * OMEGA * speed) * h; angle += speed * h; } if (Math.abs(angle - goal) < .02 && Math.abs(speed) < .4) { angle = goal; speed = 0; draw(); text(); raf = 0; root.classList.remove('moving'); done(); return; } if (Math.abs(angle - goal) < 1.5 && Math.abs(speed) < 30) done(); }
    draw(); text(); raf = requestAnimationFrame(step);
  };
  const run = () => { if (raf) return; last = performance.now(); raf = requestAnimationFrame(step); root.classList.add('moving'); };
  const to = (i: number) => { /* the short way round */ const k = Math.round((-goal / STEP - i) / N); goal = -(i + k * N) * STEP; keep(); go(); };
  /* The scroll turns the table too: it rests a little at every dish, and whatever a hand has turned, the scroll goes on from there. */
  const stop = (f: number) => { const i = Math.floor(f); return i + ease(f - i, .24, .76); }, keep = () => { clearTimeout(rest); base = goal + stop(view.f) * STEP; };
  const roll = () => { if (held) return; goal = base - stop(view.f) * STEP; clearTimeout(rest); rest = window.setTimeout(() => { if (held || signal.aborted) return; goal = Math.round(goal / STEP) * STEP; run(); }, 170); run(); };
  root.addEventListener('table-scroll', roll, { signal }); ends(signal, () => clearTimeout(rest));
  const go = () => { asked = true; if (moves()) run(); else { angle = goal; speed = 0; draw(); text(); done(); } };
  const turn = (n: number) => { goal = Math.round(goal / STEP) * STEP - n * STEP; keep(); go(); };

  const size = () => { D = plane.offsetWidth; R = D * Number(root.dataset.orbit); cx = plane.offsetLeft + D / 2; cy = plane.offsetTop + D / 2; draw(); };
  const kept = plates.findIndex((p) => p.id === chosen.dish), first = kept < 0 ? wrap(Math.round(view.f)) : kept; angle = goal = -first * STEP; keep(); tell(first); size(); root.classList.add('live');
  const ro = new ResizeObserver(size); ro.observe(root); ends(signal, () => { ro.disconnect(); cancelAnimationFrame(raf); });

  $$('[data-turn]', root).forEach((b) => b.addEventListener('click', () => turn(Number(b.dataset.turn)), { signal }));
  root.addEventListener('keydown', (e) => { if (e.altKey || e.ctrlKey || e.metaKey) return; if (e.key === 'ArrowRight') { turn(1); e.preventDefault(); } if (e.key === 'ArrowLeft') { turn(-1); e.preventDefault(); } }, { signal });

  /* By hand. A finger that moves up or down scrolls the page; only a sideways one takes hold of the table. */
  type Grip = { id: number; x: number; y: number; ox: number; oy: number; a: number; from: number; inner: boolean; start: number; end: number; mouse: boolean; trail: [number, number][] }; let grip: Grip | null = null, moved = false;
  const bearing = (g: Grip, x: number, y: number) => Math.atan2(y - g.oy, x - g.ox) / RAD;
  root.addEventListener('pointerdown', (e) => {
    moved = false; if (grip || e.button || !root.classList.contains('open')) return; const r = root.getBoundingClientRect(), ox = r.left + cx, oy = r.top + cy, d = Math.hypot(e.clientX - ox, e.clientY - oy), mouse = e.pointerType === 'mouse';
    if (d > D * .52 || (mouse && (d < D * .2 || (e.target as Element).closest('a,button,p,h3')))) return; if ((e.target as Element).closest('button')) return;
    grip = { id: e.pointerId, x: e.clientX, y: e.clientY, ox, oy, a: 0, from: angle, inner: d < D * .2, start: angle, end: e.clientX, mouse, trail: [] }; grip.a = bearing(grip, e.clientX, e.clientY);
    if (mouse) e.preventDefault();
  }, { signal });
  addEventListener('pointermove', (e) => {
    const g = grip; if (!g || e.pointerId !== g.id) return; const dx = e.clientX - g.x, dy = e.clientY - g.y;
    if (!held) { if (Math.hypot(dx, dy) < (g.mouse ? 4 : 8)) return; if (!g.mouse && Math.abs(dy) > Math.abs(dx)) { grip = null; return; } held = moved = true; clearTimeout(rest); g.from = g.start = angle; g.a = bearing(g, e.clientX, e.clientY); g.x = e.clientX; speed = 0; try { root.setPointerCapture(g.id); } catch { /* already gone */ } root.classList.add('held'); run(); }
    /* Over the words in the middle a finger moves the top edge of the table instead of spinning round the centre. */
    g.end = e.clientX; if (g.inner) angle = g.from + ((e.clientX - g.x) / R) / RAD; else { const b = bearing(g, e.clientX, e.clientY); let d = b - g.a; d -= Math.round(d / 360) * 360; g.a = b; g.from += d; angle = g.from; }
    const t = performance.now(); g.trail.push([t, angle]); while (g.trail.length > 2 && t - g.trail[0][0] > 95) g.trail.shift();
  }, { signal, passive: true });
  const free = (e: PointerEvent) => {
    /* When a finger goes from the plate to the table, the plate reports it as lost: that is not letting go. */
    if (e.type === 'lostpointercapture' && e.target !== root) return; const g = grip; if (!g || e.pointerId !== g.id) return; grip = null; if (!held) return; held = false; root.classList.remove('held');
    const t = performance.now(), a = g.trail[0], b = g.trail.at(-1), v = a && b && t - b[0] < 60 && b[0] - a[0] > 12 ? ((b[1] - a[1]) / (b[0] - a[0])) * 1000 : 0; speed = clamp(v, -520, 520);
    const was = goal; goal = Math.round((angle + clamp(speed * .2, -58, 58)) / STEP) * STEP;
    /* A short sideways swipe means the next dish, as everywhere else on a phone. */
    if (!g.mouse && goal === was && Math.abs(g.end - g.x) > 40) goal += Math.sign(angle - g.start) * STEP; keep(); go();
  };
  (['pointerup', 'pointercancel', 'lostpointercapture'] as const).forEach((n) => addEventListener(n, free as EventListener, { signal }));
  root.addEventListener('click', (e) => { if (moved) { e.preventDefault(); e.stopPropagation(); moved = false; return; } const p = (e.target as Element).closest<HTMLElement>('[data-dish-at]'); if (!p) return; const i = plates.findIndex((q) => q.box === p); if (i !== aim()) to(i); }, { signal, capture: true });
  root.addEventListener('dragstart', (e) => e.preventDefault(), { signal });

});
