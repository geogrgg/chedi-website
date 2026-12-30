/**
 * The first thing that runs. Until here the page is an ordinary document that can be read, scrolled and used; only now, when the scripts are
 * really there, may it take its richer shape. If they come late, after the guest has begun to read, the plain shape stays, so nothing jumps.
 */
const h = document.documentElement, late = h.classList.contains('nojs');
h.classList.remove('nojs'); h.classList.add('js'); if (!h.classList.contains('calm') && !(late && scrollY > 40)) h.classList.add('moves');
