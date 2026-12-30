/**
 * The music. One ordinary player for the whole visit: pages change around it. It never starts by itself; the first press fetches it and
 * plays it, a pause keeps the place, and the five strokes move only while something is really heard. A hidden window rests it.
 * An ordinary player, unlike a synthesiser, is also heard on an iPhone whose side switch is set to silent.
 */
import { $$, onPage } from './page'; import { send } from './count';
const FILES = [['/sound/chedi.m4a', 'audio/mp4; codecs="mp4a.40.2"'], ['/sound/chedi.mp3', 'audio/mpeg']] as const, LEVEL = .72;
let song: HTMLAudioElement | undefined, on = false, wait = false, fade = 0, buttons: HTMLButtonElement[] = [];
const paint = () => { const real = on && !!song && !song.paused && song.readyState > 2; buttons.forEach((b) => { b.toggleAttribute('data-on', real); b.toggleAttribute('data-wait', wait && !real); b.setAttribute('aria-pressed', String(on)); b.setAttribute('aria-label', (on ? b.dataset.pause : b.dataset.play)!); }); };
/** Softly in and out. Where the device keeps the volume to itself, as an iPhone does, this changes nothing. */
const ramp = (to: number, s: number, then?: () => void) => { cancelAnimationFrame(fade); const a = song!, from = a.volume, t0 = performance.now(); const go = (t: number) => { const k = Math.min(1, Math.max(0, (t - t0) / 1000 / s)); a.volume = from + (to - from) * k; if (k < 1 && !document.hidden) fade = requestAnimationFrame(go); else { a.volume = to; then?.(); } }; fade = requestAnimationFrame(go); };
const make = () => {
  const a = document.createElement('audio'); a.loop = true; a.preload = 'auto'; a.setAttribute('playsinline', ''); a.volume = 0; for (const [src, type] of FILES) a.append(Object.assign(document.createElement('source'), { src, type }));
  /* When neither file can be had, the control says so again by standing at "play", and the next press tries anew. */
  a.lastElementChild!.addEventListener('error', () => { if (song === a) { song = undefined; on = wait = false; paint(); } });
  (['playing', 'pause', 'waiting', 'ended'] as const).forEach((n) => a.addEventListener(n, paint));
  try { const s = (navigator as Navigator & { audioSession?: { type: string } }).audioSession; if (s) s.type = 'playback'; } catch { /* not on this device */ }
  return a;
};
/* play() is called within the press itself: a phone allows nothing later. */
function play() { on = true; wait = true; const a = (song ??= make()); a.play().then(() => { wait = false; if (on) ramp(LEVEL, .9); paint(); }).catch(() => { on = wait = false; if (a.error || a.networkState === 3) song = undefined; paint(); }); paint(); }
function pause() { on = false; if (song) { const a = song; ramp(0, .3, () => { if (!on) a.pause(); }); } paint(); }
onPage((signal) => { buttons = $$<HTMLButtonElement>('[data-sound]'); buttons.forEach((b) => b.addEventListener('click', () => { if (on) pause(); else { send('music'); play(); } }, { signal })); paint(); });
document.addEventListener('visibilitychange', () => { if (!song || !on) return; if (document.hidden) song.pause(); else { song.volume = LEVEL; void song.play().catch(paint); } });
