// @ts-nocheck: carried over from the earlier demo's site.js as it was; only the wiring to the app is new.
/* Classic library: search as you type, season chips that follow the scroll, and "Surprise me". */
import { $$, $, wide, scrollToEl, wait, viewObserver, vt } from '../core';
import { go as visit } from '../../app/navigation';

export function initLibrary() {
  const lib = $('[data-lib]');
  if (lib) {
    const q = $('[data-lib-q]', lib), out = $('[data-lib-results]', lib), seasons = $('[data-lib-seasons]', lib), empty = $('[data-lib-empty]', lib), cards = $$('.card-ep', seasons);
    let t = 0;
    q.addEventListener('input', () => { clearTimeout(t); t = wait(() => vt(() => {
      const term = q.value.trim().toLowerCase();
      if (!term) { out.hidden = true; out.innerHTML = ''; seasons.hidden = false; empty.hidden = true; return; }
      const hits = cards.filter((c) => c.dataset.title.includes(term));
      out.innerHTML = hits.slice(0, 48).map((c) => c.outerHTML).join(''); out.hidden = !hits.length; seasons.hidden = true; empty.hidden = !!hits.length;
    }), 120); });
    const chips = $$('[data-lib-jump]', lib), all = $('[data-lib-all]', lib);
    all.addEventListener('click', (e) => { e.preventDefault(); q.value = ''; q.dispatchEvent(new Event('input')); scrollToEl(lib, -60); });
    const sio = viewObserver((es) => es.forEach((e) => { if (!e.isIntersecting) return; const id = e.target.id; chips.forEach((c) => { const on = c.getAttribute('href') === '#' + id; c.classList.toggle('is-on', on); if (on && c.scrollIntoView && wide()) c.parentElement.scrollTo({ left: c.offsetLeft - 80, behavior: 'smooth' }); }); all.classList.remove('is-on'); }), { rootMargin: '-35% 0px -55% 0px' });
    $$('[data-season]', lib).forEach((s) => sio.observe(s));
  }
  const rnd = $('[data-random-ep]'), slugs = $('[data-ep-slugs]');
  if (rnd && slugs) rnd.addEventListener('click', () => { const s = JSON.parse(slugs.textContent); visit('/classic-episodes/' + s[Math.floor(Math.random() * s.length)]); });
}
