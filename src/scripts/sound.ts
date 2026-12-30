/**
 * The music. One player for the whole visit: pages change around it. It never starts by itself; the first press fetches it and
 * plays it, a pause keeps the place, and the five strokes move only while something is really heard. A hidden window rests it.
 */
import { $$, onPage } from './page'; import { send } from './count';
const FILE = '/sound/chedi.m4a', LEVEL = .5, EDGE = .25;
/** Exactly the bars that repeat, in seconds. */
const LOOP = 96;
let ctx: AudioContext | undefined, gain: GainNode, song: Promise<AudioBuffer> | undefined, node: AudioBufferSourceNode | undefined, on = false, wait = false, from = EDGE, began = 0, buttons: HTMLButtonElement[] = [];
const where = () => (ctx && node ? EDGE + ((from - EDGE + ctx.currentTime - began) % LOOP) : from);
const paint = () => { const real = on && !!node && ctx?.state === 'running'; buttons.forEach((b) => { b.toggleAttribute('data-on', real); b.toggleAttribute('data-wait', wait); b.setAttribute('aria-pressed', String(on)); b.setAttribute('aria-label', (on ? b.dataset.pause : b.dataset.play)!); }); };
const ramp = (v: number, s: number) => { const t = ctx!.currentTime; gain.gain.cancelScheduledValues(t); gain.gain.setValueAtTime(gain.gain.value, t); gain.gain.linearRampToValueAtTime(v, t + s); };
async function play() {
  on = true; wait = true;
  try {
    const c = (ctx ??= new AudioContext()); if (!gain) { gain = new GainNode(c, { gain: 0 }); gain.connect(c.destination); c.addEventListener('statechange', paint); }
    const awake = c.resume(); paint();
    const buffer = await (song ??= fetch(FILE).then((r) => { if (!r.ok) throw new Error('no music'); return r.arrayBuffer(); }).then((b) => c.decodeAudioData(b))); /* A browser that refuses to play is taken at its word: the button goes back to rest and can be pressed again. */
    await Promise.race([awake, new Promise((ok) => setTimeout(ok, 2500))]); if (c.state !== 'running') throw new Error('refused');
    if (!on || node) return; node = new AudioBufferSourceNode(c, { buffer, loop: true, loopStart: EDGE, loopEnd: EDGE + LOOP }); node.connect(gain); began = c.currentTime; node.start(0, from); ramp(LEVEL, .9);
  } catch { song = undefined; on = false; } finally { wait = false; paint(); }
}
function pause() { on = false; if (ctx && node) { const n = node; from = where(); node = undefined; ramp(0, .3); n.stop(ctx.currentTime + .34); } paint(); }
onPage((signal) => { buttons = $$<HTMLButtonElement>('[data-sound]'); buttons.forEach((b) => b.addEventListener('click', () => { if (on) pause(); else { send('music'); void play(); } }, { signal })); paint(); });
document.addEventListener('visibilitychange', () => { if (!ctx || !on) return; if (document.hidden) void ctx.suspend(); else void ctx.resume().catch(paint); });
