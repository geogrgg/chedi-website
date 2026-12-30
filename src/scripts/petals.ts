/**
 * Falling cherry petals: small curved sheets that flutter and turn in real depth, on one transparent canvas over the page.
 * They ride the wind of the scroll, give way to the finger or the mouse, and pile up on the floor at the end of the page.
 * How many fall where is written on the page itself: data-fall="1" is a lot, "0.2" is a few.
 */
type Petal = { x: number; y: number; z: number; vx: number; vy: number; a: number; b: number; c: number; va: number; vb: number; vc: number; ph: number; w: number; size: number; curl: number; tint: number; life: number; lie: number };
const N = 7, MAX = 420, rnd = (a = 1, b = 0) => b + Math.random() * (a - b);
const VS = `#version 300 es
layout(location=0) in vec2 g; layout(location=1) in vec4 p; layout(location=2) in vec4 r; layout(location=3) in vec3 k;
uniform vec2 res; out vec2 uv; out vec3 nm; out float blur, tint, fade;
mat3 rot(vec3 a){vec3 s=sin(a),c=cos(a);return mat3(c.z,s.z,0,-s.z,c.z,0,0,0,1)*mat3(c.y,0,-s.y,0,1,0,s.y,0,c.y)*mat3(1,0,0,0,c.x,s.x,0,-s.x,c.x);}
vec3 sheet(vec2 q,float c){float u=q.x,v=q.y;return vec3(u*.5,v-.5,c*(u*u*.34+(v-.42)*(v-.42)*.62-.06*u*u*u));}
void main(){uv=g;vec3 a=sheet(g,k.x),dx=sheet(g+vec2(.02,0),k.x)-a,dy=sheet(g+vec2(0,.02),k.x)-a;mat3 m=rot(r.xyz);nm=m*normalize(cross(dx,dy));vec3 q=m*a*p.w;float f=1.+q.z/900.;vec2 s=(p.xy+q.xy*f)/res*2.-1.;gl_Position=vec4(s.x,-s.y,0,1);blur=r.w;tint=k.y;fade=k.z;}`;
const FS = `#version 300 es
precision highp float; in vec2 uv; in vec3 nm; in float blur,tint,fade; out vec4 o;
void main(){float v=uv.y,u=uv.x;
 float w=pow(max(v,0.),.74)*pow(max(1.-v,0.),.42)*1.62; float notch=.055*exp(-u*u*90.); float top=1.-notch-.02;
 float d=min((w-abs(u))*.5,(top-v)*.95); d=min(d,v*.9); float e=max(fwidth(d),.004)+blur*.16; float a=smoothstep(-e*.25,e,d); if(a<.004)discard;
 vec3 n=normalize(nm); float back=step(n.z,0.); n*=1.-2.*back; vec3 L=normalize(vec3(-.35,-.62,.72)); float l=dot(n,L)*.5+.5;
 vec3 pale=vec3(1.,.935,.93), pink=vec3(.965,.70,.735), deep=vec3(.80,.36,.44);
 float vein=pow(abs(sin((u/(w+.05))*8.5)),10.)*.10*smoothstep(.05,.5,v)*(1.-smoothstep(.6,.95,v));
 vec3 c=mix(pink,pale,smoothstep(.05,.62,v+.16*abs(u))); c=mix(deep,c,smoothstep(0.,.22,v)); c=mix(c,pink,tint*.55+vein);
 c=mix(c*vec3(.90,.62,.64),c*1.05,l); c+=vec3(.10,.04,.04)*back*(1.-l); a*=fade; o=vec4(c*a,a);}`;

type Layer = { cv: HTMLCanvasElement; draw(list: Petal[], y: (p: Petal) => number, floor: boolean): void; size(w: number, h: number): void };
function layer(cv: HTMLCanvasElement): Layer | null {
  const g = cv.getContext('webgl2', { alpha: true, premultipliedAlpha: true, antialias: true, powerPreference: 'low-power' }); if (!g) return null;
  const pr = g.createProgram()!; for (const [t, s] of [[g.VERTEX_SHADER, VS], [g.FRAGMENT_SHADER, FS]] as const) { const h = g.createShader(t)!; g.shaderSource(h, s); g.compileShader(h); g.attachShader(pr, h); } g.linkProgram(pr); if (!g.getProgramParameter(pr, g.LINK_STATUS)) return null;
  const v: number[] = [], q: number[] = []; for (let y = 0; y <= N; y++) for (let x = 0; x <= N; x++) v.push(-1 + (x / N) * 2, y / N); for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) { const a = y * (N + 1) + x; q.push(a, a + 1, a + N + 1, a + 1, a + N + 2, a + N + 1); }
  g.bindVertexArray(g.createVertexArray()); g.bindBuffer(g.ARRAY_BUFFER, g.createBuffer()); g.bufferData(g.ARRAY_BUFFER, new Float32Array(v), g.STATIC_DRAW); g.enableVertexAttribArray(0); g.vertexAttribPointer(0, 2, g.FLOAT, false, 0, 0); g.bindBuffer(g.ELEMENT_ARRAY_BUFFER, g.createBuffer()); g.bufferData(g.ELEMENT_ARRAY_BUFFER, new Uint16Array(q), g.STATIC_DRAW);
  const data = new Float32Array(MAX * 11), inst = g.createBuffer(); g.bindBuffer(g.ARRAY_BUFFER, inst); g.bufferData(g.ARRAY_BUFFER, data.byteLength, g.DYNAMIC_DRAW); [[1, 4, 0], [2, 4, 16], [3, 3, 32]].forEach(([l, n, o]) => { g.enableVertexAttribArray(l); g.vertexAttribPointer(l, n, g.FLOAT, false, 44, o); g.vertexAttribDivisor(l, 1); });
  g.useProgram(pr); const res = g.getUniformLocation(pr, 'res'); g.enable(g.BLEND); g.blendFunc(g.ONE, g.ONE_MINUS_SRC_ALPHA); let w = 0, h = 0, empty = false;
  return { cv,
    size(W, H) { const d = Math.min(2, devicePixelRatio || 1); w = W; h = H; const cw = Math.round(W * d), ch = Math.round(H * d); if (cv.width !== cw || cv.height !== ch) { cv.width = cw; cv.height = ch; } g.viewport(0, 0, cw, ch); },
    draw(list, y, floor) { let n = 0; for (const p of list) { if (n >= MAX) break; const f = floor ? .6 + .4 * p.lie : air * Math.min(1, p.life * 2) * (p.z < .75 ? .74 : p.z > 1.5 ? .8 : 1); data.set([p.x, y(p), p.z, p.size, p.a, p.b, p.c, floor ? 0 : p.z > 1.5 ? (p.z - 1.2) * 1.05 : p.z < .7 ? .22 : 0, p.curl, p.tint, f], n++ * 11); }
      if (!n && empty) return; empty = !n; g.clearColor(0, 0, 0, 0); g.clear(g.COLOR_BUFFER_BIT); if (!n) return; g.bufferSubData(g.ARRAY_BUFFER, 0, data.subarray(0, n * 11)); g.uniform2f(res, w, h); g.drawElementsInstanced(g.TRIANGLES, N * N * 6, g.UNSIGNED_SHORT, 0, n); } };
}

let air = 1, W = 0, H = 0, petals: Petal[] = [], rest: Petal[] = [], gust = 0, gustV = 0, last = 0, sy = 0, raf = 0, stir = true;
let floor: { l: Layer; t: number; h: number } | null = null, zones: { t: number; b: number; k: number }[] = []; const mouse = { x: -999, y: -999, vx: 0, vy: 0, t: 0 };
function make(x: number, y: number): Petal {
  const q = Math.random(), z = q < .46 ? rnd(.95, .55) : q < .88 ? rnd(1.25, .95) : rnd(2.3, 1.6);
  return { x, y, z, vx: rnd(18, -6), vy: 34 * z, a: rnd(6.28), b: rnd(6.28), c: rnd(6.28), va: rnd(1.5, -1.5), vb: rnd(1.2, -1.2), vc: rnd(1, -1), ph: rnd(6.28), w: rnd(2.5, 1.35), size: rnd(23, 15) * z, curl: rnd(1.35, .5), tint: rnd(), life: 0, lie: 0 };
}
const lay = (x: number, d: number) => { if (rest.length > 330) rest.shift(); const z = .62 + d * .8; rest.push({ ...make(x, 0), z, size: 26 * z, lie: d, a: rnd(1.12, .62), b: rnd(.35, -.35), c: rnd(6.28), curl: rnd(.9, .3), vx: 0, vy: 0, vc: 0 }); stir = true; };
const goal = () => { const m = scrollY + innerHeight * .5, z = zones.find((q) => m >= q.t && m < q.b); return Math.round((W < 720 ? 26 : W < 1200 ? 38 : 54) * (z ? z.k : 0)); };
const quiver = (t: number, x: number, y: number) => Math.sin(t * .37 + x * .0021) + .6 * Math.sin(t * .83 + y * .0034 + 1.7) + .35 * Math.sin(t * 1.7 + x * .006);
/** Reads the page: how much falls where, and where the floor is. */
function survey() { const at = (e: Element) => { const r = e.getBoundingClientRect(); return { t: r.top + scrollY, b: r.bottom + scrollY, h: r.height }; }; zones = [...document.querySelectorAll<HTMLElement>('[data-fall]')].map((e) => ({ ...at(e), k: Number(e.dataset.fall) })); if (floor) { const r = at(floor.l.cv); floor.t = r.t; floor.h = r.h; floor.l.size(W, r.h); stir = true; } }

function step(now: number, main: Layer) {
  const dt = Math.min(.05, (now - last) / 1000 || .016), t = now / 1000; last = now; const s = scrollY, ds = s - sy; sy = s;
  gustV += (-ds * .012 - gustV) * Math.min(1, dt * 5); gust += (gustV + .22 * quiver(t, 0, 0) - gust) * Math.min(1, dt * 2.2); mouse.vx *= Math.exp(-dt * 7); mouse.vy *= Math.exp(-dt * 7);
  const g = goal(); air += ((g ? 1 : 0) - air) * Math.min(1, dt * 4); const low = floor && s + innerHeight > floor.t; if (petals.length < g && Math.random() < dt * (g - petals.length) * .9) petals.push(make(rnd(W * 1.05, -W * .15), -30));
  for (let i = petals.length - 1; i >= 0; i--) {
    const p = petals[i]; p.life += dt; p.ph += p.w * dt; const w = quiver(t, p.x, p.y + s);
    const tx = (16 + w * 26 + gust * 38) * p.z + Math.sin(p.ph) * 46 * p.z, ty = (38 + 17 * Math.cos(p.ph * 2)) * p.z + Math.abs(gust) * 3; p.vx += (tx - p.vx) * Math.min(1, dt * 1.9); p.vy += (ty - p.vy) * Math.min(1, dt * 2.2);
    const mx = p.x - mouse.x, my = p.y - mouse.y, md = Math.hypot(mx, my); if (md < 130) { const k = (1 - md / 130) * dt * 5; p.vx += mouse.vx * k * .55; p.vy += mouse.vy * k * .55; p.va += k * 2; }
    p.x += p.vx * dt; p.y += p.vy * dt - ds * Math.min(1.25, .55 + p.z * .42); p.a += (p.va + Math.cos(p.ph) * 1.1) * dt; p.b += (p.vb + Math.sin(p.ph) * .9) * dt; p.c += (p.vc * .5 + p.vx * .004) * dt; p.va *= 1 - dt * .1;
    if (floor && low) { const d = (p.y + s - floor.t) / floor.h; if (d > .16 + .78 * ((p.ph * 13.7) % 1)) { lay(p.x, Math.min(1, Math.max(0, d))); petals.splice(i, 1); continue; } }
    if (petals.length <= g + 3 && !low) { if (p.y < -70 && ds > 1) { p.y = H + rnd(60, 20); p.x = rnd(W); continue; } if (p.y > H + 60 && ds < -1) { p.y = -rnd(60, 20); p.x = rnd(W); continue; } }
    if (p.y > H + 60 || p.y < -H * .6 || p.x < -W * .25 - 80 || p.x > W + 90) petals.splice(i, 1);
  }
  petals.sort((a, b) => a.z - b.z); main.draw(petals, (p) => p.y, false);
  if (floor && low) {
    for (const p of rest) { const y = floor.t + floor.h * p.lie - s, mx = p.x - mouse.x, my = (y - mouse.y) * 1.6, md = Math.hypot(mx, my); if (md < 95 && Math.hypot(mouse.vx, mouse.vy) > 20) { const k = (1 - md / 95) * dt * 9; p.vx += mouse.vx * k * .6 + (mx / (md + 1)) * k * 14; p.vy += mouse.vy * k * .1; p.vc += k * rnd(3, -3); }
      if (Math.abs(p.vx) + Math.abs(p.vy) + Math.abs(p.vc) < .4) continue; stir = true; p.x += p.vx * dt; p.lie = Math.min(1, Math.max(.04, p.lie + (p.vy * dt) / floor.h)); p.c += p.vc * dt * .8; p.vx *= Math.exp(-dt * 2.6); p.vy *= Math.exp(-dt * 3); p.vc *= Math.exp(-dt * 2); if (p.x < -20) p.x = W + 15; if (p.x > W + 20) p.x = -15; }
    if (stir) { stir = false; rest.sort((a, b) => a.lie - b.lie); floor.l.draw(rest, (p) => floor!.h * p.lie, true); }
  }
}
/** A gust through everything that is in the air, for example when the doors move. */
export function blow(k = 1) { gustV += 2.6 * k; petals.forEach((p) => { p.vx += rnd(420, 160) * k; p.vy -= rnd(120, 20) * k; }); }
/** A handful of petals from one place, for example from a button that was pressed. */
export function burst(x: number, y: number, n = 9) { for (let i = 0; i < n && petals.length < 120; i++) { const a = rnd(-.35, -2.8), v = rnd(300, 120), p = make(x + rnd(40, -40), y); petals.push({ ...p, z: rnd(1.25, .8), size: rnd(24, 15), vx: Math.cos(a) * v, vy: Math.sin(a) * v, life: .3 }); } }
export function start(cv: HTMLCanvasElement) {
  const main = layer(cv); if (!main) return; const f = document.querySelector<HTMLCanvasElement>('[data-floor]'), fl = f && layer(f); if (fl) floor = { l: fl, t: 1e9, h: 1 };
  const size = () => { const w = document.documentElement.clientWidth, h = cv.clientHeight; if (w !== W || h !== H) { W = w; H = h; main.size(W, H); } survey(); };
  size(); sy = scrollY; for (let i = 0; i < goal() * .85; i++) petals.push(make(rnd(W), rnd(H))); if (floor) for (let i = 0; i < Math.min(230, W / 5 + 60); i++) lay(rnd(W), Math.max(.06, Math.random() ** .62));
  addEventListener('resize', size); new ResizeObserver(size).observe(document.body);
  addEventListener('pointermove', (e) => { const d = Math.max(8, e.timeStamp - mouse.t); if (d < 120) { mouse.vx = ((e.clientX - mouse.x) / d) * 500 + mouse.vx * .5; mouse.vy = ((e.clientY - mouse.y) / d) * 500 + mouse.vy * .5; } mouse.x = e.clientX; mouse.y = e.clientY; mouse.t = e.timeStamp; }, { passive: true });
  const loop = (n: number) => { raf = requestAnimationFrame(loop); step(n, main); }, run = () => { cancelAnimationFrame(raf); if (!document.hidden) { last = performance.now(); raf = requestAnimationFrame(loop); } }; document.addEventListener('visibilitychange', run); run();
}
