/**
 * Cherry blossom for the whole site, on one transparent canvas over the page.
 * - Branches: photographs of Chedi's own tree, hung wherever the page has a [data-branch], swaying in the wind.
 * - Petals: small curved sheets that fall, flutter and turn in real depth. They ride the wind of the scroll,
 *   give way to the pointer, and now and then settle on a line of the page ([data-perch]) until a gust takes them.
 * - The floor ([data-floor]) at the end of the page keeps what has fallen.
 */
type Petal = { x: number; y: number; z: number; vx: number; vy: number; a: number; b: number; c: number; va: number; vb: number; vc: number; ph: number; w: number; size: number; curl: number; tint: number; life: number; on: Perch | null; ox: number; left: number; lie: number };
type Perch = { el: Element; x: number; y: number; w: number; n: number };
type Branch = { el: HTMLElement; x: number; y: number; w: number; h: number; flip: number; root: number; seed: number };
const N = 7;
const rnd = (a = 1, b = 0) => b + Math.random() * (a - b);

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
 c*=mix(.50,1.06,l); c+=vec3(.14,.05,.05)*back*(1.-l); a*=fade; o=vec4(c*a,a);}`;
const BV = `#version 300 es
layout(location=0) in vec2 g; uniform vec2 res; uniform vec4 box; uniform vec4 s; uniform vec2 wind; out vec2 uv; out float far;
void main(){uv=vec2(s.x>0.?g.x:1.-g.x,g.y); float d=abs(uv.x-s.y); far=d; float t=s.z; float k=d*d;
 vec2 q=box.xy+g*box.zw; q.y+=k*box.w*(.040*sin(t*.86+d*1.7)+.016*sin(t*2.3+d*5.)+wind.y*.05); q.x+=k*box.z*(.012*sin(t*.71+1.3)+wind.x*.030);
 vec2 c=q/res*2.-1.; gl_Position=vec4(c.x,-c.y,0,1);}`;
const BF = `#version 300 es
precision highp float; in vec2 uv; in float far; uniform sampler2D t; uniform vec4 s; out vec4 o;
void main(){vec2 q=uv; q+=far*vec2(sin(s.z*2.1+uv.y*31.+uv.x*17.),cos(s.z*1.8+uv.x*37.))*.0011; vec4 c=texture(t,q); o=c*s.w;}`;

let gl: WebGL2RenderingContext | null = null, cv: HTMLCanvasElement, P: WebGLProgram, Bp: WebGLProgram, inst: WebGLBuffer, vaoP: WebGLVertexArrayObject, vaoB: WebGLVertexArrayObject, tex: WebGLTexture | null = null;
let W = 0, H = 0, dpr = 1, petals: Petal[] = [], perches: Perch[] = [], branches: Branch[] = [], rest: Petal[] = [], floor: { y: number; h: number } | null = null, zones: { t: number; b: number; k: number }[] = [];
let last = 0, sy = 0, gust = 0, gustV = 0, raf = 0, drawnB = false, texOk = false, fresh = true;
const mouse = { x: -999, y: -999, vx: 0, vy: 0, t: 0 };
const calm = matchMedia('(prefers-reduced-motion: reduce)');
const data = new Float32Array(420 * 11);

function program(v: string, f: string) {
  const g = gl!, p = g.createProgram()!;
  for (const [t, s] of [[g.VERTEX_SHADER, v], [g.FRAGMENT_SHADER, f]] as const) { const h = g.createShader(t)!; g.shaderSource(h, s); g.compileShader(h); if (!g.getShaderParameter(h, g.COMPILE_STATUS)) throw new Error(g.getShaderInfoLog(h) ?? 'shader'); g.attachShader(p, h); }
  g.linkProgram(p); if (!g.getProgramParameter(p, g.LINK_STATUS)) throw new Error('link'); return p;
}
function grid(nx: number, ny: number, x0: number) {
  const g = gl!, v: number[] = [], i: number[] = [];
  for (let y = 0; y <= ny; y++) for (let x = 0; x <= nx; x++) v.push(x0 + (x / nx) * (1 - x0), y / ny);
  for (let y = 0; y < ny; y++) for (let x = 0; x < nx; x++) { const a = y * (nx + 1) + x; i.push(a, a + 1, a + nx + 1, a + 1, a + nx + 2, a + nx + 1); }
  const vao = g.createVertexArray()!; g.bindVertexArray(vao);
  g.bindBuffer(g.ARRAY_BUFFER, g.createBuffer()); g.bufferData(g.ARRAY_BUFFER, new Float32Array(v), g.STATIC_DRAW); g.enableVertexAttribArray(0); g.vertexAttribPointer(0, 2, g.FLOAT, false, 0, 0);
  g.bindBuffer(g.ELEMENT_ARRAY_BUFFER, g.createBuffer()); g.bufferData(g.ELEMENT_ARRAY_BUFFER, new Uint16Array(i), g.STATIC_DRAW); return vao;
}

/** Reads the page: where the branches hang, which lines can carry a petal, how much should fall where. */
export function survey() {
  if (!gl) return;
  const s = scrollY, at = (e: Element) => { const r = e.getBoundingClientRect(); return { x: r.left, y: r.top + s, w: r.width, h: r.height }; };
  const old = new Map(perches.map((p) => [p.el, p]));
  perches = [...document.querySelectorAll('[data-perch]')].map((el) => { const r = at(el), q = old.get(el); const v = { el, x: r.x, y: r.y + Number((el as HTMLElement).dataset.perch || 0), w: r.w, n: q?.n ?? 0 }; if (q) { Object.assign(q, v); return q; } return v; });
  petals.forEach((p) => { if (p.on && !perches.includes(p.on)) p.on = null; });
  branches = [...document.querySelectorAll<HTMLElement>('[data-branch]')].map((el, i) => ({ el, ...at(el), flip: el.dataset.branch === 'right' ? -1 : 1, root: 0, seed: i * 7.3 }));
  zones = [...document.querySelectorAll<HTMLElement>('[data-petals]')].map((el) => { const r = at(el); return { t: r.y, b: r.y + r.h, k: Number(el.dataset.petals) }; });
  const f = document.querySelector('[data-floor]'); const was = floor; floor = f ? (({ y, h }) => ({ y, h }))(at(f)) : null;
  if (floor && !was && !calm.matches) for (let i = 0; i < Math.min(190, W / 6); i++) lay(rnd(W), Math.random() ** .8);
  if (!floor) rest = [];
  if (petals.length === 0 && !calm.matches) for (let i = 0; i < goal() * .7; i++) petals.push(make(rnd(W), rnd(H)));
}
function lay(x: number, d: number) { if (rest.length > 260) rest.shift(); const z = .55 + d * .85; rest.push({ ...make(x, 0), z, size: 25 * z, lie: d, a: rnd(1.12, .62), b: rnd(.35, -.35), c: rnd(6.28), curl: rnd(.9, .3), vx: 0, vy: 0 }); }
function make(x: number, y: number): Petal {
  const q = Math.random(), z = q < .5 ? rnd(.95, .55) : q < .9 ? rnd(1.25, .95) : rnd(2.3, 1.6);
  return { x, y, z, vx: rnd(18, -6), vy: 34 * z, a: rnd(6.28), b: rnd(6.28), c: rnd(6.28), va: rnd(1.5, -1.5), vb: rnd(1.2, -1.2), vc: rnd(1, -1), ph: rnd(6.28), w: rnd(2.5, 1.35), size: rnd(23, 15) * z, curl: rnd(1.35, .5), tint: rnd(), life: 0, on: null, ox: 0, left: 0, lie: 0 };
}
const weight = () => { const m = scrollY + H * .5; const z = zones.find((q) => m >= q.t && m < q.b); return z ? z.k : .3; };
const goal = () => (W < 720 ? 24 : W < 1200 ? 36 : 50) * weight();
function spawn() {
  const vis = branches.filter((b) => b.y - scrollY < H && b.y + b.h > scrollY);
  if (vis.length && Math.random() < .5) { const b = vis[Math.floor(Math.random() * vis.length)]; const u = rnd(.95, .15); return make(b.x + (b.flip > 0 ? u : 1 - u) * b.w, b.y - scrollY + b.h * (.2 + u * .5)); }
  return make(rnd(W * 1.05, -W * .15), -30);
}
const quiver = (t: number, x: number, y: number) => Math.sin(t * .37 + x * .0021) + .6 * Math.sin(t * .83 + y * .0034 + 1.7) + .35 * Math.sin(t * 1.7 + x * .006);

function step(now: number) {
  raf = requestAnimationFrame(step);
  const dt = Math.min(.05, (now - last) / 1000 || .016), t = now / 1000; last = now;
  const s = scrollY, ds = s - sy; sy = s;
  gustV += (-ds * .012 - gustV) * Math.min(1, dt * 5); gust += (gustV + .22 * quiver(t, 0, 0) - gust) * Math.min(1, dt * 2.2);
  mouse.vx *= Math.exp(-dt * 7); mouse.vy *= Math.exp(-dt * 7);
  const g = goal(); if (petals.length < g && Math.random() < dt * (g - petals.length) * .8) petals.push(spawn());
  const strong = Math.abs(ds) / Math.max(dt, .008) > 2600;
  for (let i = petals.length - 1; i >= 0; i--) {
    const p = petals[i]; p.life += dt;
    if (p.on) {
      p.y = p.on.y - s - 1.5 * p.z; p.x = p.on.x + p.ox; p.left -= dt; p.a += (1.2 - p.a) * Math.min(1, dt * 7); p.b += (0 - p.b) * Math.min(1, dt * 7); p.c += p.vc * dt * .0;
      const near = Math.hypot(mouse.x - p.x, mouse.y - p.y) < 46 && Math.hypot(mouse.vx, mouse.vy) > 60;
      if (p.left < 0 || strong || near) { p.on.n--; p.on = null; p.vy = -rnd(90, 30); p.vx = rnd(70, 10) + mouse.vx * (near ? .25 : 0); p.va = rnd(3, -3); p.vb = rnd(3, -3); p.life = 1; p.left = 1.4; }
      if (p.y < -60 || p.y > H + 80) { if (p.on) p.on.n--; petals.splice(i, 1); }
      continue;
    }
    p.ph += p.w * dt; const w = quiver(t, p.x, p.y + s);
    const tx = (16 + w * 26 + gust * 38) * p.z + Math.sin(p.ph) * 46 * p.z, ty = (38 + 17 * Math.cos(p.ph * 2)) * p.z + Math.abs(gust) * 3;
    p.vx += (tx - p.vx) * Math.min(1, dt * 1.9); p.vy += (ty - p.vy) * Math.min(1, dt * 2.2);
    const mx = p.x - mouse.x, my = p.y - mouse.y, md = Math.hypot(mx, my); if (md < 130) { const k = (1 - md / 130) * dt * 5; p.vx += mouse.vx * k * .55; p.vy += mouse.vy * k * .55; p.va += k * 2; }
    const y0 = p.y + s; p.x += p.vx * dt; p.y += p.vy * dt - ds * Math.min(1.25, .55 + p.z * .42);
    p.a += (p.va + Math.cos(p.ph) * 1.1) * dt; p.b += (p.vb + Math.sin(p.ph) * .9) * dt; p.c += (p.vc * .5 + p.vx * .004) * dt; p.va *= 1 - dt * .1;
    if (p.left > 0) p.left -= dt; const y1 = p.y + s;
    if (p.left <= 0 && p.z > .72 && p.z < 1.25 && Math.abs(ds) < 14 && p.life > .6 && p.vy > 0) for (const q of perches) if (y0 < q.y && y1 >= q.y && p.x > q.x + 4 && p.x < q.x + q.w - 4 && q.n < Math.max(1, q.w / 85) && Math.random() < .62) { p.on = q; q.n++; p.ox = p.x - q.x; p.left = rnd(19, 6); p.a %= 6.28; p.b %= 6.28; if (p.a > 3.14) p.a -= 6.28; if (p.b > 3.14) p.b -= 6.28; if (p.a < -3.14) p.a += 6.28; if (p.b < -3.14) p.b += 6.28; break; }
    if (floor && y1 > floor.y + floor.h * (.12 + .8 * (p.ph * 13.7 % 1)) && s + H > floor.y) { lay(p.x, Math.min(1, Math.max(0, (y1 - floor.y) / floor.h))); petals.splice(i, 1); continue; }
    if (petals.length <= g + 3 && !(floor && s + H > floor.y)) { if (p.y < -70 && ds > 1) { p.y = H + rnd(60, 20); p.x = rnd(W); continue; } if (p.y > H + 60 && ds < -1) { p.y = -rnd(60, 20); p.x = rnd(W); continue; } }
    if (p.y > H + 60 || p.y < -H * .6 || p.x < -W * .25 - 80 || p.x > W + 90) petals.splice(i, 1);
  }
  if (floor && s + H > floor.y) for (const p of rest) {
    const y = floor.y + floor.h * p.lie - s, mx = p.x - mouse.x, my = (y - mouse.y) * 1.6, md = Math.hypot(mx, my);
    if (md < 95) { const k = (1 - md / 95) * dt * 9; p.vx += mouse.vx * k * .6 + (mx / (md + 1)) * k * 14; p.vy += mouse.vy * k * .10; p.vc += k * rnd(3, -3) * Math.min(1, Math.abs(mouse.vx) / 200); }
    p.x += p.vx * dt; p.lie = Math.min(1, Math.max(0, p.lie + p.vy * dt / floor.h)); p.c += p.vc * dt * .8; p.vx *= Math.exp(-dt * 2.6); p.vy *= Math.exp(-dt * 3); p.vc *= Math.exp(-dt * 2);
    if (p.x < -20) p.x = W + 15; if (p.x > W + 20) p.x = -15;
  }
  draw(t);
}
function draw(t: number) {
  const g = gl!, s = scrollY; const vis = texOk ? branches.filter((b) => b.y - s < H + 60 && b.y + b.h > s - 60) : [];
  let n = 0; const add = (p: Petal, y: number, f: number, b: number) => { if (n >= 420) return; data.set([p.x, y, p.z, p.size, p.a, p.b, p.c, b, p.curl, p.tint, f], n * 11); n++; };
  if (floor && s + H > floor.y - 40) [...rest].sort((a, b) => a.lie - b.lie).forEach((p) => add(p, floor!.y + floor!.h * p.lie - s, .55 + .45 * p.lie, 0));
  petals.sort((a, b) => a.z - b.z).forEach((p) => add(p, p.y, Math.min(1, p.life * 2) * (p.z < .75 ? .72 : p.z > 1.5 ? .78 : 1), p.on ? 0 : p.z > 1.5 ? (p.z - 1.2) * 1.05 : p.z < .7 ? .22 : 0));
  if (!n && !vis.length && !drawnB && !fresh) return; fresh = false; drawnB = vis.length > 0 || n > 0;
  g.viewport(0, 0, cv.width, cv.height); g.clearColor(0, 0, 0, 0); g.clear(g.COLOR_BUFFER_BIT); g.enable(g.BLEND); g.blendFunc(g.ONE, g.ONE_MINUS_SRC_ALPHA);
  if (vis.length) { g.useProgram(Bp); g.bindVertexArray(vaoB); g.activeTexture(g.TEXTURE0); g.bindTexture(g.TEXTURE_2D, tex); const U = (k: string) => g.getUniformLocation(Bp, k); g.uniform2f(U('res'), W, H); g.uniform1i(U('t'), 0);
    for (const b of vis) { g.uniform4f(U('box'), b.x, b.y - s, b.w, b.h); g.uniform4f(U('s'), b.flip, b.root, calm.matches ? 0 : t + b.seed, 1); g.uniform2f(U('wind'), gust * .9 * b.flip, gust); g.drawElements(g.TRIANGLES, 24 * 14 * 6, g.UNSIGNED_SHORT, 0); } }
  if (n) { g.useProgram(P); g.bindVertexArray(vaoP); g.bindBuffer(g.ARRAY_BUFFER, inst); g.bufferSubData(g.ARRAY_BUFFER, 0, data.subarray(0, n * 11)); g.uniform2f(g.getUniformLocation(P, 'res'), W, H); g.drawElementsInstanced(g.TRIANGLES, N * N * 6, g.UNSIGNED_SHORT, 0, n); }
}
function size() { W = document.documentElement.clientWidth; H = innerHeight; dpr = Math.min(W < 720 ? 2 : 1.75, devicePixelRatio || 1); cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr); fresh = true; survey(); if (calm.matches) draw(0); }

export function startPetals(canvas: HTMLCanvasElement, branch: string) {
  cv = canvas; gl = cv.getContext('webgl2', { alpha: true, premultipliedAlpha: true, antialias: true, powerPreference: 'low-power' }); if (!gl) return; const g = gl;
  try { P = program(VS, FS); Bp = program(BV, BF); } catch (e) { console.warn(e); gl = null; return; }
  vaoB = grid(24, 14, 0); vaoP = grid(N, N, -1); inst = g.createBuffer()!; g.bindBuffer(g.ARRAY_BUFFER, inst); g.bufferData(g.ARRAY_BUFFER, data.byteLength, g.DYNAMIC_DRAW);
  [[1, 4, 0], [2, 4, 16], [3, 3, 32]].forEach(([l, n, o]) => { g.enableVertexAttribArray(l); g.vertexAttribPointer(l, n, g.FLOAT, false, 44, o); g.vertexAttribDivisor(l, 1); });
  const load = (im: TexImageSource, ready: boolean) => { tex = g.createTexture(); g.bindTexture(g.TEXTURE_2D, tex); g.pixelStorei(g.UNPACK_PREMULTIPLY_ALPHA_WEBGL, !ready); g.texImage2D(g.TEXTURE_2D, 0, g.RGBA, g.RGBA, g.UNSIGNED_BYTE, im); g.generateMipmap(g.TEXTURE_2D); g.texParameteri(g.TEXTURE_2D, g.TEXTURE_MIN_FILTER, g.LINEAR_MIPMAP_LINEAR); g.texParameteri(g.TEXTURE_2D, g.TEXTURE_WRAP_S, g.CLAMP_TO_EDGE); g.texParameteri(g.TEXTURE_2D, g.TEXTURE_WRAP_T, g.CLAMP_TO_EDGE); texOk = true; fresh = true; if (calm.matches) draw(0); };
  fetch(branch).then((r) => r.blob()).then((b) => createImageBitmap(b, { premultiplyAlpha: 'premultiply' })).then((b) => load(b, true)).catch(() => { const im = new Image(); im.onload = () => { try { load(im, false); } catch { /* petals still fall without the branches */ } }; im.src = branch; });
  size(); sy = scrollY; addEventListener('resize', size); new ResizeObserver(() => survey()).observe(document.body); setInterval(survey, 1500);
  addEventListener('pointermove', (e) => { const d = Math.max(8, e.timeStamp - mouse.t); if (d < 120) { mouse.vx = (e.clientX - mouse.x) / d * 1000 * .5 + mouse.vx * .5; mouse.vy = (e.clientY - mouse.y) / d * 1000 * .5 + mouse.vy * .5; } mouse.x = e.clientX; mouse.y = e.clientY; mouse.t = e.timeStamp; }, { passive: true });
  if (calm.matches) { addEventListener('scroll', () => requestAnimationFrame(() => draw(0)), { passive: true }); return; }
  const run = () => { cancelAnimationFrame(raf); if (!document.hidden) { last = performance.now(); raf = requestAnimationFrame(step); } }; document.addEventListener('visibilitychange', run); run();
}
/** A gust through the whole page, for example when a page changes. */
export function blow(k = 1) { gustV += 2.6 * k; petals.forEach((p) => { if (p.on) { p.on.n--; p.on = null; p.left = 1.5; } p.vx += rnd(420, 160) * k; p.vy -= rnd(120, 20) * k; }); }
