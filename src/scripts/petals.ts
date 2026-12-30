/**
 * Cherry petals that let go of the real branches in the pictures. A handful, never a curtain: now and then one, sometimes
 * two or three after each other. They flutter as thin curved sheets in real depth, catch the light when they turn, pass behind
 * the table when they fall far away, and keep clear of the words. Two lie on the stone and turn with it.
 */
import { $$, clamp, ease, ends, onPage, since } from './page'; import { lively, onStill } from './still'; import { stand } from './table'; import { view } from './opening';
type Petal = { x: number; y: number; z: number; vx: number; vy: number; a: number; b: number; c: number; va: number; vb: number; vc: number; ph: number; w: number; size: number; curl: number; tint: number; life: number; out: number };
const N = 7, MAX = 40, rnd = (a = 1, b = 0) => b + Math.random() * (a - b);
const VS = `#version 300 es
layout(location=0) in vec2 g; layout(location=1) in vec4 p; layout(location=2) in vec4 r; layout(location=3) in vec4 k;
uniform vec2 res; out vec2 uv; out vec3 nm; out float blur, tint, fade, lum;
mat3 rot(vec3 a){vec3 s=sin(a),c=cos(a);return mat3(c.z,s.z,0,-s.z,c.z,0,0,0,1)*mat3(c.y,0,-s.y,0,1,0,s.y,0,c.y)*mat3(1,0,0,0,c.x,s.x,0,-s.x,c.x);}
vec3 sheet(vec2 q,float c){float u=q.x,v=q.y;return vec3(u*.5,v-.5,c*(u*u*.34+(v-.42)*(v-.42)*.62-.06*u*u*u));}
void main(){uv=g;vec3 a=sheet(g,k.x),dx=sheet(g+vec2(.02,0),k.x)-a,dy=sheet(g+vec2(0,.02),k.x)-a;mat3 m=rot(r.xyz);nm=m*normalize(cross(dx,dy));vec3 q=m*a*p.w;float f=1.+q.z/900.;vec2 s=(p.xy+q.xy*f)/res*2.-1.;gl_Position=vec4(s.x,-s.y,0,1);blur=r.w;tint=k.y;fade=k.z;lum=k.w;}`;
const FS = `#version 300 es
precision highp float; in vec2 uv; in vec3 nm; in float blur,tint,fade,lum; out vec4 o;
void main(){float v=uv.y,u=uv.x;
 float w=pow(max(v,0.),.74)*pow(max(1.-v,0.),.42)*1.62; float notch=(.045+.05*tint)*exp(-u*u*90.); float top=1.-notch-.02;
 float d=min((w-abs(u))*.5,(top-v)*.95); d=min(d,v*.9); float e=max(fwidth(d),.004)+blur*.16; float a=smoothstep(-e*.25,e,d); if(a<.004)discard;
 if(lum<0.){a*=fade*.5;o=vec4(0.,0.,0.,a);return;}
 vec3 n=normalize(nm); float back=step(n.z,0.); n*=1.-2.*back; vec3 L=normalize(vec3(-.42,-.66,.62)); float l=clamp(dot(n,L)*.62+.42,0.,1.);
 vec3 cream=vec3(1.,.945,.905), rose=vec3(.90,.66,.655), deep=vec3(.62,.27,.32);
 float vein=pow(abs(sin((u/(w+.05))*8.5)),10.)*.09*smoothstep(.05,.5,v)*(1.-smoothstep(.6,.95,v));
 vec3 c=mix(rose,cream,smoothstep(.05,.62,v+.16*abs(u))); c=mix(deep,c,smoothstep(0.,.24,v)); c=mix(c,rose,tint*.40+vein); c=mix(c,c*vec3(.80,.56,.57),back*.75);
 c*=(.20+.92*l)*lum; a*=fade; o=vec4(c*a,a);}`;
let cv: HTMLCanvasElement | null = null, draw: ((list: number[][]) => void) | null = null, W = 1, H = 1, gl: WebGL2RenderingContext | null = null, tried = false;
function make() {
  tried = true; cv = document.createElement('canvas'); cv.style.cssText = 'position:absolute;inset:0;width:100%;height:100%'; const g = cv.getContext('webgl2', { alpha: true, premultipliedAlpha: true, antialias: true, powerPreference: 'low-power' }); if (!g) { cv = null; return; }
  const build = () => {
    const pr = g.createProgram()!; for (const [t, s] of [[g.VERTEX_SHADER, VS], [g.FRAGMENT_SHADER, FS]] as const) { const h = g.createShader(t)!; g.shaderSource(h, s); g.compileShader(h); g.attachShader(pr, h); } g.linkProgram(pr); if (!g.getProgramParameter(pr, g.LINK_STATUS)) return null;
    const v: number[] = [], q: number[] = []; for (let y = 0; y <= N; y++) for (let x = 0; x <= N; x++) v.push(-1 + (x / N) * 2, y / N); for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) { const a = y * (N + 1) + x; q.push(a, a + 1, a + N + 1, a + 1, a + N + 2, a + N + 1); }
    g.bindVertexArray(g.createVertexArray()); g.bindBuffer(g.ARRAY_BUFFER, g.createBuffer()); g.bufferData(g.ARRAY_BUFFER, new Float32Array(v), g.STATIC_DRAW); g.enableVertexAttribArray(0); g.vertexAttribPointer(0, 2, g.FLOAT, false, 0, 0); g.bindBuffer(g.ELEMENT_ARRAY_BUFFER, g.createBuffer()); g.bufferData(g.ELEMENT_ARRAY_BUFFER, new Uint16Array(q), g.STATIC_DRAW);
    const data = new Float32Array(MAX * 12); g.bindBuffer(g.ARRAY_BUFFER, g.createBuffer()); g.bufferData(g.ARRAY_BUFFER, data.byteLength, g.DYNAMIC_DRAW); [1, 2, 3].forEach((l, i) => { g.enableVertexAttribArray(l); g.vertexAttribPointer(l, 4, g.FLOAT, false, 48, i * 16); g.vertexAttribDivisor(l, 1); });
    g.useProgram(pr); const res = g.getUniformLocation(pr, 'res'); g.enable(g.BLEND); g.blendFunc(g.ONE, g.ONE_MINUS_SRC_ALPHA); let empty = false;
    return (list: number[][]) => { const n = Math.min(MAX, list.length); if (!n && empty) return; empty = !n; g.clearColor(0, 0, 0, 0); g.clear(g.COLOR_BUFFER_BIT); if (!n) return; for (let i = 0; i < n; i++) data.set(list[i], i * 12); g.bufferSubData(g.ARRAY_BUFFER, 0, data.subarray(0, n * 12)); g.uniform2f(res, W, H); g.drawElementsInstanced(g.TRIANGLES, N * N * 6, g.UNSIGNED_SHORT, 0, n); };
  };
  draw = build(); gl = g; cv.addEventListener('webglcontextlost', (e) => { e.preventDefault(); draw = null; }); cv.addEventListener('webglcontextrestored', () => { draw = build(); });
}
/** Where petals let go: along the undersides of the boughs, as parts of the photograph. */
const BOUGH = { wide: [[.470, .362, .20, .02], [.820, .300, .13, .03], [.690, .225, .08, .03]], tall: [[.350, .515, .30, .015], [.880, .470, .10, .02], [.500, .300, .10, .05]] };
onPage((signal) => {
  const airs = $$('[data-petals]'); if (!airs.length) return; if (!tried) make(); if (!cv) return;
  let petals: Petal[] = [], raf = 0, last = 0, scene: HTMLElement | null = null, wait = .5, more = 0, far = view.far, nearIn = rnd(9, 4); const seen = new Set<HTMLElement>(), mouse = { x: -999, y: -999, vx: 0, vy: 0, t: 0 }, small = innerWidth < 700;
  const sizeUp = () => { if (!scene || !cv) return; W = scene.clientWidth; H = scene.clientHeight; const d = Math.min(small ? 2 : 1.75, devicePixelRatio || 1), w = Math.round(W * d), h = Math.round(H * d); if (cv.width !== w || cv.height !== h) { cv.width = w; cv.height = h; } gl?.viewport(0, 0, w, h); };
  const make1 = (x: number, y: number, z: number): Petal => ({ x, y, z, vx: rnd(8, -10), vy: 16 * z, a: rnd(6.28), b: rnd(6.28), c: rnd(6.28), va: rnd(1.5, -1.5), vb: rnd(1.3, -1.3), vc: rnd(.9, -.9), ph: rnd(6.28), w: rnd(2.3, 1.3), size: (small ? 17 : 22) * z * rnd(1.15, .85), curl: rnd(1.3, .5), tint: rnd(), life: 0, out: 1 });
  const table = () => scene?.dataset.petals === 'opening' && view.p > .5;
  const drop = () => {
    if (scene?.dataset.petals === 'end') { petals.push(make1(W * rnd(.17, .01), H * rnd(.34, .12), rnd(1.2, .75))); return; }
    if (scene?.dataset.petals === 'hall') { const tall = W < H; petals.push(make1(W * (tall ? rnd(.96, .34) : Math.random() < .7 ? rnd(.93, .68) : rnd(.67, .58)), H * (tall ? rnd(.56, .36) : rnd(.50, .28)), rnd(.95, .55))); return; }
    if (table()) { if (W > 900) petals.push(make1(W - Math.min(W * .28, H * .47, 560) * rnd(.92, .10), H * rnd(.25, .10), rnd(1.05, .7))); else petals.push(make1(W * rnd(1.02, .86), -20, rnd(1.15, .7))); return; }
    const f = view.frame, list = BOUGH[view.tall ? 'tall' : 'wide'], b = list[Math.random() < .62 ? 0 : Math.random() < .6 ? 1 : 2], q = Math.random(), z = q < .5 ? rnd(.72, .5) : rnd(1.15, .85); let x = f.x + (b[0] + b[2] * Math.random()) * f.w, y = f.y + (b[1] + b[3] * rnd(1, -1)) * f.h; x = view.x + (x - view.x) * view.far; y = view.y + (y - view.y) * view.far; petals.push(make1(x, y, z));
  };
  const step = (now: number) => {
    raf = requestAnimationFrame(step); if (!draw || !scene) return; const dt = since(now, last), t = now / 1000; last = now; const open = scene.dataset.petals === 'opening', on = table(), most = (small ? 6 : 10) * (on ? .4 : 1) * (stand.held ? .5 : 1);
    /* Long quiet, then two or three in loose succession */
    wait -= dt; if (wait <= 0) { if (petals.length < most) drop(); if (more > 0) { more--; wait = rnd(.9, .25); } else { more = Math.random() < .45 ? Math.round(rnd(2.4, .6)) : 0; wait = on ? rnd(7, 3) : rnd(3.4, 1); } }
    nearIn -= dt; if (nearIn < 0 && open && view.p < .3) { nearIn = rnd(22, 12); petals.push(make1(W * rnd(1, .72), -70, rnd(3, 2.4))); }
    const k = open ? view.far / far : 1; far = view.far; mouse.vx *= Math.exp(-dt * 6); mouse.vy *= Math.exp(-dt * 6); const wind = 7 * Math.sin(t * .31) + 5 * Math.sin(t * .73 + 1.7), out: number[][] = [];
    const wx = W * (small ? 0 : .37), tw = Math.min(290, W * .43);
    for (let i = petals.length - 1; i >= 0; i--) {
      const p = petals[i]; p.life += dt; p.ph += p.w * dt; if (k !== 1) { const q = 1 + (k - 1) * (.5 + p.z * .7); p.x = view.x + (p.x - view.x) * q; p.y = view.y + (p.y - view.y) * q; }
      let tx = (wind + 6) * p.z + Math.sin(p.ph) * 34 * p.z; const ty = (31 + 13 * Math.cos(p.ph * 2)) * p.z;
      /* Words come first: petals lean away from them */
      if (open && !on && !small && p.x < wx + 60) tx += (wx + 60 - p.x) * .9; if (on && Math.abs(p.x - view.cx) < tw + 40 && p.y > view.cy - view.d * .24) tx += Math.sign(p.x - view.cx || 1) * 60;
      const mx = p.x - mouse.x, my = p.y - mouse.y, md = Math.hypot(mx, my); if (md < 120) { const f = (1 - md / 120) * dt * 4; p.vx += mouse.vx * f * .45; p.vy += mouse.vy * f * .45; p.va += f * 2; }
      p.vx += (tx - p.vx) * Math.min(1, dt * 1.8); p.vy += (ty - p.vy) * Math.min(1, dt * 2.1); p.x += p.vx * dt; p.y += p.vy * dt; p.a += (p.va + Math.cos(p.ph) * 1.1) * dt; p.b += (p.vb + Math.sin(p.ph) * .9) * dt; p.c += (p.vc * .5 + p.vx * .004) * dt; p.va *= 1 - dt * .1;
      /* Far ones disappear behind the round top; the others leave before they reach the actions */
      if (open && !on && p.z < .8) { const ex = (p.x - view.x) / view.a; if (Math.abs(ex) < 1 && p.y > view.y - view.a * .36 * Math.sqrt(1 - ex * ex) - 2) p.out -= dt * 9; }
      const low = open ? (small && !on ? .74 : .93) : .74; if (p.y > H * low) p.out -= dt * 1.6; if (p.z > 2 ? p.y > H + 80 : p.out <= 0 || p.y > H + 40 || p.x < -60 || p.x > W + 90) { petals.splice(i, 1); continue; }
      const lx = (p.x - (on ? view.cx : W * .56)) / (W * .62), ly = (p.y - H * .42) / (H * .7), lum = p.z > 2 ? .5 : .42 + .62 * Math.exp(-(lx * lx + ly * ly) * 1.5);
      out.push([p.x, p.y, p.z, p.size, p.a, p.b, p.c, p.z > 2 ? 1.5 : p.z < .7 ? .16 : 0, p.curl, p.tint, Math.min(1, p.life * 1.7) * clamp(p.out) * (p.z > 2 ? .62 : .96), lum]);
    }
    if (open && view.p > .72) { const v = ease(view.p, .74, .9), R = view.d; for (const [f, r, s, c, w] of [[31, .405, 20, .6, .1], [152, .43, 17, 2.4, .8], [213, .29, 18, 4.1, .4]]) { const a = ((f + stand.angle) * Math.PI) / 180, x = view.cx + Math.sin(a) * r * R, y = view.cy - Math.cos(a) * r * R, q = s * (small ? .8 : 1), sh = [x + q * .10, y + q * .17, 1, q, .5, .12, c + a, .35, .5, w, v * .9, -1]; out.unshift([x, y, 1, q, .5, .12, c + a, 0, .5, w, v, .30 + .62 * Math.exp(-(((x - view.cx) / (R * .36)) ** 2) - (((y - view.cy + R * .35) / (R * .30)) ** 2))]); out.unshift(sh); } }
    draw(out);
  };
  const pick = () => { const want = lively() && !document.hidden ? airs.find((a) => seen.has(a)) ?? null : null; if (want !== scene) { petals = []; scene = want; if (want) { want.append(cv!); sizeUp(); wait = .4; } } cancelAnimationFrame(raf); raf = 0; if (scene) { last = performance.now(); raf = requestAnimationFrame(step); } else draw?.([]); };
  const io = new IntersectionObserver((es) => { es.forEach((e) => { if (e.isIntersecting) seen.add(e.target as HTMLElement); else seen.delete(e.target as HTMLElement); }); pick(); }); airs.forEach((a) => io.observe(a)); const ro = new ResizeObserver(sizeUp); airs.forEach((a) => ro.observe(a)); onStill(signal, pick);
  addEventListener('pointermove', (e) => { if (!scene || e.pointerType === 'touch') return; const r = scene.getBoundingClientRect(), x = e.clientX - r.left, y = e.clientY - r.top, d = Math.max(8, e.timeStamp - mouse.t); if (d < 120) { mouse.vx = clamp(((x - mouse.x) / d) * 400 + mouse.vx * .4, -900, 900); mouse.vy = clamp(((y - mouse.y) / d) * 400 + mouse.vy * .4, -900, 900); } mouse.x = x; mouse.y = y; mouse.t = e.timeStamp; }, { signal, passive: true });
  ends(signal, () => { cancelAnimationFrame(raf); io.disconnect(); ro.disconnect(); cv?.remove(); });
});
