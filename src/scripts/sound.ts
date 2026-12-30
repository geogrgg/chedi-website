/**
 * The music: one ordinary player for the whole visit, and pages change around it. It tries to begin by itself, because that is how the evening is meant. Most browsers only allow sound after
 * the guest has touched the page; then it begins with the first press, wherever that is. Whoever turns it off is not asked again: the choice is kept on the device. The three roofs move only while
 * something is really heard. An ordinary player, unlike a synthesiser, is also heard on an iPhone whose side switch is set to silent.
 */
import { $$, onPage } from './page'; import { send } from './count';
const FILES = [['/sound/chedi.m4a', 'audio/mp4; codecs="mp4a.40.2"'], ['/sound/chedi.mp3', 'audio/mpeg']] as const, LEVEL = .62;
const keep = { get: () => { try { return localStorage.getItem('chedi-sound'); } catch { return null; } }, set: (v: string) => { try { localStorage.setItem('chedi-sound', v); } catch { /* storage switched off */ } } };
let song: HTMLAudioElement | undefined, on = false, wait = false, fade = 0, buttons: HTMLButtonElement[] = [];
const paint = () => { const real = on && !!song && !song.paused && song.readyState > 2; buttons.forEach((b) => { b.toggleAttribute('data-on', real); b.toggleAttribute('data-wait', wait && !real); b.setAttribute('aria-pressed', String(on)); b.setAttribute('aria-label', (on ? b.dataset.pause : b.dataset.play)!); }); };
/** Softly in and out. Where the device keeps the volume to itself, as an iPhone does, this changes nothing. */
const ramp = (to: number, s: number, then?: () => void) => { cancelAnimationFrame(fade); const a = song!, from = a.volume, t0 = performance.now(); const go = (t: number) => { const k = Math.min(1, Math.max(0, (t - t0) / 1000 / s)); a.volume = from + (to - from) * k; if (k < 1 && !document.hidden) fade = requestAnimationFrame(go); else { a.volume = to; then?.(); } }; fade = requestAnimationFrame(go); };
const make = () => {
  const a = document.createElement('audio'); a.loop = true; a.preload = 'none'; a.setAttribute('playsinline', ''); a.volume = 0; for (const [src, type] of FILES) a.append(Object.assign(document.createElement('source'), { src, type }));
  /* When neither file can be had, the control says so again by standing at "play", and the next press tries anew. */
  a.lastElementChild!.addEventListener('error', () => { if (song === a) { song = undefined; on = wait = false; paint(); } });
  (['playing', 'pause', 'waiting', 'ended'] as const).forEach((n) => a.addEventListener(n, paint));
  try { const s = (navigator as Navigator & { audioSession?: { type: string } }).audioSession; if (s) s.type = 'playback'; } catch { /* not on this device */ }
  return a;
};
/* play() is called within the press itself: a phone allows nothing later. `asked` is false when the page begins by itself; then the control changes only once something is heard. */
function play(asked: boolean): Promise<boolean> {
  deaf(); const a = (song ??= make()); if (asked) { on = wait = true; paint(); }
  return a.play().then(() => { on = true; wait = false; ramp(LEVEL, asked ? .9 : 2.2); paint(); return true; }).catch((e: unknown) => { on = wait = false; if (!(e instanceof DOMException && e.name === 'NotAllowedError')) song = undefined; paint(); return false; });
}
function pause() { on = false; if (song) { const a = song; ramp(0, .3, () => { if (!on) a.pause(); }); } paint(); }
/* The first press of the visit, if the browser has not let the music begin. A press that leaves the page, such as a booking or a call, and the music control itself are left alone. */
const TOUCH = ['pointerup', 'keydown'] as const;
const first = (e: Event) => { const t = e.target as Element | null; if (!e.isTrusted || t?.closest?.('[data-sound],a[target],a[href^="mailto:"],a[href^="tel:"]')) return; if (e instanceof KeyboardEvent && /^(Tab|Shift|Control|Alt|Meta|Escape)$/.test(e.key)) return; if (keep.get() === 'off') { deaf(); return; } void play(false).then((ok) => { if (!ok && keep.get() !== 'off') listen(); }); };
const listen = () => TOUCH.forEach((n) => addEventListener(n, first, { passive: true })), deaf = () => TOUCH.forEach((n) => removeEventListener(n, first));
const begin = () => { const n = navigator as Navigator & { connection?: { saveData?: boolean }; getAutoplayPolicy?: (t: string) => string }; if (on || song || keep.get() === 'off' || n.connection?.saveData) return; if (n.getAutoplayPolicy?.('mediaelement') === 'disallowed') { listen(); return; } void play(false).then((ok) => { if (!ok) listen(); }); };
const soon = () => window.setTimeout(begin, 900); if (document.readyState === 'complete') soon(); else addEventListener('load', soon, { once: true });
onPage((signal) => { buttons = $$<HTMLButtonElement>('[data-sound]'); buttons.forEach((b) => b.addEventListener('click', () => { if (on) { keep.set('off'); deaf(); pause(); } else { keep.set('on'); send('music'); void play(true); } }, { signal })); paint(); });
document.addEventListener('visibilitychange', () => { if (!song || !on) return; if (document.hidden) song.pause(); else { song.volume = LEVEL; void song.play().catch(paint); } });
