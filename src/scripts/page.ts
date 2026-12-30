/**
 * The life of one page. Pages change without a reload, so that the music plays on. Everything a script
 * sets up on a page must therefore end with it: pass `signal` to every listener, hand anything else to `ends`.
 */
let life = new AbortController();
const mounts: ((signal: AbortSignal) => void)[] = [];
/** Runs now, and again on every page the guest moves to. */
export function onPage(mount: (signal: AbortSignal) => void) { mounts.push(mount); mount(life.signal); }
export const ends = (signal: AbortSignal, f: () => void) => signal.addEventListener('abort', f, { once: true });
export const leavePage = () => life.abort();
export const startPage = () => { life = new AbortController(); mounts.forEach((m) => m(life.signal)); };
/** False when the guest has asked the device for less movement. The class is set before the first picture appears. */
export const moves = () => document.documentElement.classList.contains('moves');
export const $ = <T extends HTMLElement = HTMLElement>(q: string, r: ParentNode = document) => r.querySelector<T>(q);
export const $$ = <T extends HTMLElement = HTMLElement>(q: string, r: ParentNode = document) => [...r.querySelectorAll<T>(q)];
export const clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v));
/** Seconds since the last picture. A stalled device can hand over a time that lies in the past: time never runs backwards here, and never leaps. */
export const since = (now: number, last: number, most = .05) => Math.min(most, Math.max(.001, (now - last) / 1000));
export const mix = (a: number, b: number, t: number) => a + (b - a) * t;
/** 0 before a, 1 after b, and a soft slope between them. */
export const ease = (v: number, a = 0, b = 1) => { const t = clamp((v - a) / (b - a)); return t * t * (3 - 2 * t); };
