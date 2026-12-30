/**
 * The way through the opening, in hundredths of a screen: up to the tree and through its blossoms (ENTER), one full turn of the table (TURN), and a breath before the wok (REST).
 * Everything follows from the scroll position, so it runs backwards as well as forwards, and the page itself is never held.
 */
export const ENTER = 78, TURN = 136, REST = 12;
/** How far the table has turned after a part `t` of its way, in dishes. It moves from dish to dish and lingers a little at each one; it never goes back while the page goes on. */
export const dishes = (t: number, n: number) => { const x = Math.min(1, Math.max(0, t)) * n, k = Math.min(n - 1, Math.floor(x)), f = Math.min(1, Math.max(0, (x - k - .17) / .66)); return k + f * f * (3 - 2 * f); };
