/** The menu: which part is being read, the short list on a phone, and the row a guest was sent to. */
import { $, $$, ends, onPage } from './page';
onPage((signal) => {
  const root = $('[data-menu]'); if (!root) return; const nav = $('[data-parts]', root)!, links = $$<HTMLAnchorElement>('[data-part]', nav), parts = links.map((a) => document.getElementById(a.dataset.part!)!), pick = $('[data-pick]', nav)!, now = $('[data-now]', nav)!, mark = $('[data-mark]', nav)!;
  let cur = -1, raf = 0, wide = false;
  const line = () => { const a = links[Math.max(0, cur)]; mark.style.transform = `translateX(${a.offsetLeft}px) scaleX(${a.offsetWidth / 100})`; };
  const read = () => { raf = 0; const y = nav.getBoundingClientRect().bottom + innerHeight * .16; let i = parts.findLastIndex((p) => p.getBoundingClientRect().top <= y); if (scrollY + innerHeight >= document.documentElement.scrollHeight - 4 && i < parts.length - 1 && parts.at(-1)!.getBoundingClientRect().top < innerHeight) i = parts.length - 1; i = Math.max(0, i); if (i === cur) return; cur = i; links.forEach((a, j) => { if (j === i) a.setAttribute('aria-current', 'true'); else a.removeAttribute('aria-current'); }); now.textContent = links[i].textContent; line(); };
  addEventListener('scroll', () => { raf ||= requestAnimationFrame(read); }, { signal, passive: true }); const ro = new ResizeObserver(() => { read(); line(); }); ro.observe(nav); ends(signal, () => { ro.disconnect(); cancelAnimationFrame(raf); }); read(); void document.fonts.ready.then(line);
  const open = (v: boolean) => { wide = v; nav.classList.toggle('wide', v); pick.setAttribute('aria-expanded', String(v)); };
  pick.addEventListener('click', () => open(!wide), { signal }); nav.addEventListener('click', (e) => { if ((e.target as Element).closest('[data-part]')) open(false); }, { signal, capture: true }); nav.addEventListener('keydown', (e) => { if (e.key === 'Escape' && wide) { open(false); pick.focus(); } }, { signal }); document.addEventListener('pointerdown', (e) => { if (wide && !nav.contains(e.target as Node)) open(false); }, { signal });
  const id = location.hash.slice(1), row = id && document.getElementById(id); if (row && row.classList.contains('dish')) { row.classList.add('lit'); const timer = window.setTimeout(() => row.classList.remove('lit'), 2600); ends(signal, () => clearTimeout(timer)); }
});
