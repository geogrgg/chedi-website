/** Tells the server that a page was opened or a button pressed: a tick in a daily total. No cookie, no identifier, nothing about the guest. */
const n = navigator as Navigator & { globalPrivacyControl?: boolean }, off = n.webdriver || n.globalPrivacyControl === true || n.doNotTrack === '1';
const page = document.body.dataset.page, device = matchMedia('(min-width: 1024px)').matches ? 'computer' : matchMedia('(min-width: 700px)').matches ? 'tablet' : 'phone';
const send = (what: string, detail = '') => { if (!off) navigator.sendBeacon('/api/count', JSON.stringify({ what, detail, lang: document.documentElement.lang, device })); };
send('open', page); const last = new Map<string, number>();
document.addEventListener('click', (e) => { const a = (e.target as Element).closest<HTMLElement>('[data-count]'); if (!a) return; const k = `${a.dataset.count}|${a.dataset.at ?? ''}`, t = Date.now(); if (t - (last.get(k) ?? 0) < 1500) return; last.set(k, t); send(a.dataset.count!, a.dataset.at); });
export {};
