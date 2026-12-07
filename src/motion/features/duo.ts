// @ts-nocheck: carried over from the earlier demo's site.js as it was; only the wiring to the app is new.
/* Two hosts: the two halves of one picture slide together as you scroll. */
import { $$, $, G, reduce } from '../core';

export function initDuo() {
  /* ---------- two hosts: the two halves of one picture come together */
  const duo = $('[data-duo]');
  if (duo && G && !reduce) {
    const ph = $('[data-duo-photo]', duo);
    $$('[data-duo-half]', duo).forEach((hf) => { const d = +hf.dataset.duoHalf; G.fromTo(hf, { xPercent: d * 6, yPercent: d * -7, rotate: d * 2.2 }, { xPercent: 0, yPercent: 0, rotate: 0, ease: 'none', scrollTrigger: { trigger: ph, start: 'top 95%', end: 'top 28%', scrub: 0.6 } }); });
  }
}
