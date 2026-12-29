/** Writes the group enquiry as an email on the guest's own device. Nothing is sent or stored here. */
export function enquiry(form: HTMLFormElement) {
  const w = JSON.parse(form.dataset.words!) as Record<string, string>, say = form.querySelector<HTMLElement>('[data-say]')!, date = form.elements.namedItem('date') as HTMLInputElement, guests = form.elements.namedItem('guests') as HTMLInputElement;
  const now = new Date(); date.min = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`;
  const nice = (v: string) => (v ? v.split('-').reverse().join('.') : '');
  const text = () => { const rows = [...form.querySelectorAll<HTMLInputElement>('[data-label]')].map((f) => [f.dataset.label!, f.name === 'date' ? nice(f.value) : f.value.trim()]).filter(([, v]) => v).map(([l, v]) => `${l}: ${v}`); return `${w.hello}\n\n${rows.join('\n')}\n`; };
  const ok = () => { const bad = [date, guests].filter((f) => !f.checkValidity()); [date, guests].forEach((f) => f.setAttribute('aria-invalid', String(bad.includes(f)))); if (bad.length) { say.textContent = w.need; bad[0].focus(); return false; } say.textContent = ''; return true; };
  form.addEventListener('submit', (e) => { e.preventDefault(); if (!ok()) return; location.href = `mailto:${form.dataset.to}?subject=${encodeURIComponent(`${w.subject}, ${nice(date.value)}`)}&body=${encodeURIComponent(text().replace(/\n/g, '\r\n'))}`; });
  form.querySelector('[data-copy]')!.addEventListener('click', async () => { if (!ok()) return; try { await navigator.clipboard.writeText(text()); say.textContent = w.copied; } catch { say.textContent = w.failed; } });
}
