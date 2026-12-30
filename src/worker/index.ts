/** The website is plain files. This small program hands out the film in pieces, which iPhones insist on, and adds up what is pressed, one total per day. No address, name or identifier is read or kept. */
import { tallinn } from '../data/hours';
interface Env { ASSETS: { fetch(r: Request): Promise<Response> }; DB?: { prepare(q: string): { bind(...v: unknown[]): { run(): Promise<unknown> } } } }
const WHAT = ['open', 'reserve', 'phone', 'email', 'directions', 'events', 'category', 'instagram', 'facebook', 'language-et', 'language-en', 'nav-menu', 'nav-restaurant', 'nav-groups', 'nav-contact', 'music', 'dish'];
const DETAIL = ['', 'home', 'menu', 'groups', 'privacy', 'lost', 'bar', 'panel', 'hero', 'contact', 'closing', 'foot', 'eelroad', 'supid', 'kala', 'liha', 'koogiviljad', 'magustoidud'];
const BOT = /bot|crawl|spider|slurp|headless|lighthouse|pagespeed|preview|monitor|curl|wget|python|facebookexternalhit|whatsapp|telegram/i;
/** The part of a file that was asked for. Cloudflare's own file server always sends the whole. */
async function piece(request: Request, env: Env): Promise<Response> {
  const headers = new Headers(request.headers), want = /^bytes=(\d*)-(\d*)$/.exec(headers.get('range') ?? ''); headers.delete('range');
  const whole = await env.ASSETS.fetch(new Request(request.url, { method: request.method, headers })); const out = new Headers(whole.headers); out.set('Accept-Ranges', 'bytes');
  if (whole.status !== 200 || request.method !== 'GET' || !want || (!want[1] && !want[2]) || headers.has('if-range')) return new Response(whole.body, { status: whole.status, headers: out });
  const data = await whole.arrayBuffer(), size = data.byteLength, from = want[1] ? Number(want[1]) : Math.max(0, size - Number(want[2])), to = want[1] && want[2] ? Math.min(Number(want[2]), size - 1) : size - 1;
  if (from >= size || from > to) { out.set('Content-Range', `bytes */${size}`); return new Response(null, { status: 416, headers: out }); }
  out.set('Content-Range', `bytes ${from}-${to}/${size}`); out.set('Content-Length', String(to - from + 1)); return new Response(data.slice(from, to + 1), { status: 206, headers: out });
}
export default {
  async fetch(request: Request, env: Env): Promise<Response> {
    const url = new URL(request.url); if ((url.pathname.startsWith('/film/') || url.pathname.startsWith('/sound/'))) return piece(request, env); if (url.pathname !== '/api/count') return env.ASSETS.fetch(request);
    const done = new Response(null, { status: 204 }), h = request.headers;
    if (request.method !== 'POST') return new Response(null, { status: 405, headers: { Allow: 'POST' } });
    if (!env.DB || h.get('origin') !== url.origin || h.get('sec-gpc') === '1' || h.get('dnt') === '1' || BOT.test(h.get('user-agent') ?? 'bot')) return done;
    try {
      const text = await request.text(); if (text.length > 300) return done; const b = JSON.parse(text) as Record<string, unknown>;
      if (!WHAT.includes(b.what as string) || !DETAIL.includes(b.detail as string) || !['et', 'en'].includes(b.lang as string) || !['computer', 'tablet', 'phone'].includes(b.device as string)) return done;
      await env.DB.prepare('INSERT INTO counts (day, what, detail, lang, device, n) VALUES (?, ?, ?, ?, ?, 1) ON CONFLICT (day, what, detail, lang, device) DO UPDATE SET n = n + 1').bind(tallinn().slice(0, 10), b.what, b.detail, b.lang, b.device).run();
    } catch (e) { console.error('Not counted', e instanceof Error ? e.message : ''); }
    return done;
  },
};
