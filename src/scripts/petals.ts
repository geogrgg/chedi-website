/** A handful of petals over the opening film. They stay on the picture side, clear of the words, and rest whenever nobody can see them. */
type P = { x: number; y: number; z: number; a: number; b: number; c: number; va: number; vb: number; vc: number; f: number; w: number };
const VS = `#version 300 es
in vec2 g;uniform vec4 p;uniform vec3 r;uniform vec2 res;out vec2 uv;out vec3 nm;
mat3 rot(vec3 a){vec3 s=sin(a),c=cos(a);return mat3(c.z,s.z,0,-s.z,c.z,0,0,0,1)*mat3(c.y,0,-s.y,0,1,0,s.y,0,c.y)*mat3(1,0,0,0,c.x,s.x,0,-s.x,c.x);}
vec3 sheet(vec2 q){float u=q.x,v=q.y;return vec3(u*.5,v-.5,.9*(u*u*.34+(v-.42)*(v-.42)*.62-.06*u*u*u));}
void main(){uv=g;vec3 a=sheet(g),dx=sheet(g+vec2(.02,0))-a,dy=sheet(g+vec2(0,.02))-a;mat3 m=rot(r);nm=m*normalize(cross(dx,dy));vec3 q=m*a*p.z;vec2 s=(p.xy+q.xy)/res*2.-1.;gl_Position=vec4(s.x,-s.y,0,1);}`;
const FS = `#version 300 es
precision highp float;in vec2 uv;in vec3 nm;uniform vec4 p;out vec4 o;
void main(){float v=uv.y,u=uv.x,w=pow(max(v,0.),.74)*pow(max(1.-v,0.),.42)*1.62,t=.98-.055*exp(-u*u*90.),d=min(min((w-abs(u))*.5,(t-v)*.95),v*.9),e=max(fwidth(d),.004),a=smoothstep(-e*.25,e,d);if(a<.004)discard;
vec3 n=normalize(nm);if(n.z<0.)n=-n;float l=dot(n,normalize(vec3(-.35,-.62,.72)))*.5+.5;vec3 c=mix(vec3(.93,.66,.68),vec3(1.,.93,.91),smoothstep(.05,.62,v+.16*abs(u)));c=mix(vec3(.78,.38,.44),c,smoothstep(0.,.22,v))*mix(.42,1.,l);a*=p.w;o=vec4(c*a,a);}`;
export function petals(cv: HTMLCanvasElement) {
  const g = cv.getContext('webgl2', { alpha: true, premultipliedAlpha: true, antialias: true, powerPreference: 'low-power' }); if (!g) return;
  const pr = g.createProgram()!; for (const [t, s] of [[g.VERTEX_SHADER, VS], [g.FRAGMENT_SHADER, FS]] as const) { const h = g.createShader(t)!; g.shaderSource(h, s); g.compileShader(h); g.attachShader(pr, h); } g.linkProgram(pr); if (!g.getProgramParameter(pr, g.LINK_STATUS)) return; g.useProgram(pr);
  const v: number[] = []; const N = 7; for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) for (const [i, j] of [[0, 0], [1, 0], [0, 1], [1, 0], [1, 1], [0, 1]]) v.push(((x + i) / N) * 2 - 1, (y + j) / N);
  g.bindBuffer(g.ARRAY_BUFFER, g.createBuffer()); g.bufferData(g.ARRAY_BUFFER, new Float32Array(v), g.STATIC_DRAW); const loc = g.getAttribLocation(pr, 'g'); g.enableVertexAttribArray(loc); g.vertexAttribPointer(loc, 2, g.FLOAT, false, 0, 0); g.enable(g.BLEND); g.blendFunc(g.ONE, g.ONE_MINUS_SRC_ALPHA);
  const up = g.getUniformLocation(pr, 'p'), ur = g.getUniformLocation(pr, 'r'), us = g.getUniformLocation(pr, 'res'), rnd = (a: number, b: number) => a + Math.random() * (b - a);
  let W = 0, H = 0, raf = 0, last = 0, on = false, phone = false; const list: P[] = [];
  /* The part of the picture that has no words on it. */
  const x0 = () => (phone ? 0 : W * .46), y0 = 78, y1 = () => H * (phone ? .54 : .92);
  const make = (first: boolean): P => ({ x: rnd(x0() + 30, W - 10), y: first ? rnd(y0, y1()) : y0, z: rnd(13, 23), a: rnd(0, 6), b: rnd(0, 6), c: rnd(0, 6), va: rnd(-1, 1), vb: rnd(-1, 1), vc: rnd(-.6, .6), f: rnd(0, 6), w: rnd(1.1, 1.8) });
  const size = () => { const d = Math.min(devicePixelRatio, 2); W = cv.clientWidth; H = cv.clientHeight; cv.width = W * d; cv.height = H * d; phone = innerWidth <= 900 && innerHeight > innerWidth; const n = phone ? 4 : 8; while (list.length < n) list.push(make(true)); list.length = n; };
  const step = (t: number) => { raf = requestAnimationFrame(step); const dt = Math.min(.05, (t - last) / 1000); last = t; g.viewport(0, 0, cv.width, cv.height); g.clearColor(0, 0, 0, 0); g.clear(g.COLOR_BUFFER_BIT); g.uniform2f(us, W, H);
    list.forEach((p, i) => { p.f += p.w * dt; p.x += (Math.sin(p.f) * 22 + 5) * dt; p.y += (24 + 9 * Math.cos(p.f * 2)) * (p.z / 18) * dt; p.a += (p.va + Math.cos(p.f)) * dt * .8; p.b += (p.vb + Math.sin(p.f) * .8) * dt * .8; p.c += p.vc * dt; const e = Math.min(1, Math.max(0, (y1() - p.y) / 90)) * Math.min(1, Math.max(0, (p.x - x0()) / 60)) * Math.min(1, Math.max(0, p.y - y0) / 60); if (p.y > y1() || p.x < x0() - 20 || p.x > W + 20) list[i] = make(false); else { g.uniform4f(up, p.x, p.y, p.z, Math.max(0, e) * .92); g.uniform3f(ur, p.a, p.b, p.c); g.drawArrays(g.TRIANGLES, 0, v.length / 2); } }); };
  const run = () => { cancelAnimationFrame(raf); if (on && !document.hidden) { last = performance.now(); raf = requestAnimationFrame(step); } };
  new ResizeObserver(size).observe(cv); new IntersectionObserver((e) => { on = e.at(-1)!.isIntersecting; run(); }).observe(cv); document.addEventListener('visibilitychange', run);
}
