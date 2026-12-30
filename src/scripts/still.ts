/** Movement that goes on by itself, the film and the petals, can be stopped. The choice holds on every page and has nothing to do with the music. */
import { $$, moves, onPage } from './page';
const KEY = 'chedi-still'; let still = false; try { still = localStorage.getItem(KEY) === '1'; } catch { /* storage switched off */ }
const ask = new Set<() => void>();
export const lively = () => moves() && !still;
/** Runs whenever the guest stops or starts the movement, and when the window is hidden or shown. */
export const onStill = (signal: AbortSignal, f: () => void) => { ask.add(f); signal.addEventListener('abort', () => ask.delete(f), { once: true }); };
const tell = () => { document.documentElement.classList.toggle('rests', still); $$('[data-still]').forEach((b) => { b.textContent = (still ? b.dataset.go : b.dataset.stop)!; b.setAttribute('aria-pressed', String(still)); }); };
onPage((signal) => { tell(); $$('[data-still]').forEach((b) => b.addEventListener('click', () => { still = !still; try { if (still) localStorage.setItem(KEY, '1'); else localStorage.removeItem(KEY); } catch { /* private window */ } tell(); ask.forEach((f) => f()); }, { signal })); });
document.addEventListener('visibilitychange', () => ask.forEach((f) => f()));
