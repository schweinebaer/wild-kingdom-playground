// @ts-nocheck: carried over from the earlier demo's site.js as it was; only the wiring to the app is new.
/* Animal names over a full-bleed picture: the picture follows the name under the pointer (or the one in the middle of the screen on touch). */
import { $$, $, fine, listen, nextFrame } from '../core';

export function initFauna() {
  /* ---------- animal names over a full-bleed picture */
  const fauna = $('[data-fauna]');
  if (fauna) {
    const items = $$('[data-fauna-item]', fauna), imgs = $$('[data-fauna-img]', fauna); let cur = 0;
    const act = (i) => {
      if (i === cur) return;
      imgs.forEach((im) => im.classList.remove('was-on')); imgs[cur].classList.add('was-on'); imgs[cur].classList.remove('is-on');
      items[cur].classList.remove('is-on'); cur = i; items[i].classList.add('is-on'); imgs[i].classList.add('is-on');
    };
    items.forEach((a, i) => { a.addEventListener('pointerenter', () => fine && act(i)); a.addEventListener('focus', () => act(i)); });
    if (!fine) {
      let tick = false;
      listen(window, 'scroll', () => { if (tick) return; tick = true; nextFrame(() => {
        tick = false; const r = fauna.getBoundingClientRect(); if (r.bottom < 0 || r.top > innerHeight) return;
        let best = 0, bd = 1e9; items.forEach((a, i) => { const b = a.getBoundingClientRect(); const d = Math.abs(b.top + b.height / 2 - innerHeight * 0.46); if (d < bd) { bd = d; best = i; } }); act(best);
      }); }, { passive: true });
    }
  }
}
