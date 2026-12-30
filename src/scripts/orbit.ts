/**
 * The petal on the buttons. A thread follows the real edge of every button and a petal rests in its cleft. When a pointer, the keyboard or a finger comes, the petal
 * goes once round the real edge and draws the thread behind it; when it is left, the thread runs on after the petal and is taken in. Everything
 * moves forward only, along one path, so it can be left and met again at any moment without a jump. The link itself never waits for any of it.
 */
import { $$, clamp, ends, moves, onPage, since } from './page';
const LEAD = .02;
/** At rest the petal lies in the cleft and points along the words; on its way it follows the edge. */
const rest = (h: number) => { const d = Math.abs(h - Math.round(h)); return 118 * (1 - clamp(d / .05)) ** 2; };
type Ring = { e: HTMLElement; b: SVGPathElement; a: SVGPathElement; p: HTMLElement; len: number; head: number; tail: number; vh: number; vt: number; to: number; from: number; on: boolean; raf: number; last: number; w: number; off: number };
/** The outline of a cherry petal lying on its side, `o` outside the button: a narrow foot on the left, two full cheeks, and the cleft at the tip on the right, where the line begins and ends. */
function outline(w: number, h: number, o: number) {
  const W = w + 2 * o, H = h + 2 * o, f = (n: number) => n.toFixed(2), X = (n: number) => f(n - o), Y = (n: number) => f(n * H - o), k = H * .078;
  const upper = `C${X(W - k * .55)} ${Y(.435)} ${X(W)} ${Y(.40)} ${X(W)} ${Y(.31)}C${X(W)} ${Y(.11)} ${X(W - H * .25)} ${Y(0)} ${X(W - H * .56)} ${Y(0)}`;
  const lower = `C${X(W - H * .25)} ${Y(1)} ${X(W)} ${Y(.89)} ${X(W)} ${Y(.69)}C${X(W)} ${Y(.60)} ${X(W - k * .55)} ${Y(.565)} ${X(W - k)} ${Y(.5)}`;
  return `M${X(W - k)} ${Y(.5)}${upper}C${X(W * .62)} ${Y(-.004)} ${X(H * 1.30)} ${Y(.010)} ${X(H * .86)} ${Y(.052)}C${X(H * .36)} ${Y(.10)} ${X(0)} ${Y(.28)} ${X(0)} ${Y(.5)}C${X(0)} ${Y(.72)} ${X(H * .36)} ${Y(.90)} ${X(H * .86)} ${Y(.948)}C${X(H * 1.30)} ${Y(.990)} ${X(W * .62)} ${Y(1.004)} ${X(W - H * .56)} ${Y(1)}${lower}Z`;
}
onPage((signal) => {
  const rings = new Map<Element, Ring>(), calm = !moves();
  const pose = (r: Ring) => {
    if (r.w === 0) return; // not laid out yet, for instance inside the closed menu
    const long = clamp(r.head - r.tail, .02, 1), u = (((r.head % 1) + 1) % 1) * r.len, a = r.b.getPointAtLength(u), c = r.b.getPointAtLength((u + 1) % r.len), flat = Math.sin(r.head * Math.PI * 4) * 26 * clamp(r.vh * .6);
    r.b.style.strokeDasharray = `${long * 1000} ${1001 - long * 1000}`; r.b.style.strokeDashoffset = `${-r.tail * 1000}`;
    r.p.style.transform = `translate(${a.x.toFixed(2)}px,${a.y.toFixed(2)}px) rotate(${(Math.atan2(c.y - a.y, c.x - a.x) * 57.296 + 200 + flat + rest(r.head)).toFixed(1)}deg)`; r.e.style.setProperty('--full', clamp((long - LEAD) * 9).toFixed(3));
  };
  const step = (r: Ring) => (now: number) => {
    const dt = since(now, r.last, .11), n = Math.ceil(dt / .017), quick = r.w < 190 ? 7.6 : 6.3; r.last = now;
    for (let i = 0; i < n; i++) { const h = dt / n; r.vh += (quick * quick * (r.to - r.head) - 2 * quick * r.vh) * h; r.head += r.vh * h; r.vt += (100 * (r.from - r.tail) - 20 * r.vt) * h; r.tail = Math.min(r.head - .02, r.tail + r.vt * h); }
    if (Math.abs(r.to - r.head) < .0008 && Math.abs(r.vh) < .01 && Math.abs(r.from - r.tail) < .0008) { const k = Math.floor(r.from + LEAD + .01); r.head = r.to -= k; r.tail = r.from -= k; r.vh = r.vt = 0; r.raf = 0; pose(r); return; }
    pose(r); r.raf = requestAnimationFrame(step(r));
  };
  const run = (r: Ring) => { if (r.raf) return; r.last = performance.now(); r.raf = requestAnimationFrame(step(r)); };
  const meet = (r: Ring) => { clearTimeout(r.off); if (r.on) return; r.on = true; if (calm) { r.tail = r.head - 1; pose(r); return; } if (r.to - r.head < .3) r.to = Math.round(r.to) + 1; run(r); };
  const part = (r: Ring) => { if (!r.on) return; r.on = false; if (calm) { r.tail = r.head - LEAD; pose(r); return; } r.from = r.to - LEAD; run(r); };
  const size = (r: Ring) => { const w = r.e.offsetWidth, h = r.e.offsetHeight; if (!w) return; r.w = w; const d = outline(w, h, r.e.classList.contains('open') ? 0 : h < 52 ? 3.5 : 4.5), skin = r.e.querySelector<HTMLElement>('.skin')!; skin.style.clipPath = `path("${outline(w, h, 0)}")`; skin.style.borderRadius = '0'; r.a.setAttribute('d', d); r.b.setAttribute('d', d); r.len = r.b.getTotalLength(); pose(r); r.e.dataset.ring = ''; };
  const ro = new ResizeObserver((es) => es.forEach((e) => { const r = rings.get(e.target); if (r) size(r); }));
  $$('.btn').forEach((e) => {
    const [a, b] = [...e.querySelectorAll('path')], r: Ring = { e, a, b, p: e.querySelector('b')!, len: 1, head: 0, tail: -LEAD, vh: 0, vt: 0, to: 0, from: -LEAD, on: false, raf: 0, last: 0, w: 0, off: 0 }; rings.set(e, r); ro.observe(e, { box: 'border-box' });
    e.addEventListener('pointerenter', (x) => { if (x.pointerType === 'mouse' || x.pointerType === 'pen') meet(r); }, { signal }); e.addEventListener('pointerleave', (x) => { if (x.pointerType !== 'touch' && !e.matches(':focus-visible')) part(r); }, { signal });
    e.addEventListener('focus', () => { if (e.matches(':focus-visible')) meet(r); }, { signal }); e.addEventListener('blur', () => part(r), { signal });
    /* A finger does not hover, so the petal answers the touch itself, and lets go a moment later. */
    e.addEventListener('pointerdown', (x) => { if (x.pointerType === 'touch') meet(r); }, { signal, passive: true }); (['pointerup', 'pointercancel'] as const).forEach((n) => e.addEventListener(n, (x) => { if (x.pointerType === 'touch') { clearTimeout(r.off); r.off = window.setTimeout(() => part(r), n === 'pointerup' ? 760 : 60); } }, { signal, passive: true }));
  });
  /* When a main button first comes into view, the petal goes round once and lies down again. Once per button and page, never all the time. */
  if (!calm) { const io = new IntersectionObserver((es) => es.forEach((x) => { const r = rings.get(x.target); if (!x.isIntersecting || !r) return; io.unobserve(x.target); r.off = window.setTimeout(() => { meet(r); r.off = window.setTimeout(() => { if (!r.e.matches(':hover,:focus-visible')) part(r); }, 1050); }, 420); }), { threshold: 1 }); rings.forEach((r) => { if (!r.e.matches('.open,.small,dialog .btn')) io.observe(r.e); }); ends(signal, () => io.disconnect()); }
  ends(signal, () => { ro.disconnect(); rings.forEach((r) => { cancelAnimationFrame(r.raf); clearTimeout(r.off); }); });
});
