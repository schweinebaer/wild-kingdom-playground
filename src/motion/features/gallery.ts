// @ts-nocheck: carried over from the earlier demo's site.js as it was; only the wiring to the app is new.
/* Photo galleries: a full-screen viewer with arrow keys. */
import { $$, $, lenis } from '../core';

export function initGallery() {
  /* ---------- photo galleries: full-screen viewer with arrow keys */
  const gal = $('[data-gallery]');
  if (gal) {
    const box = $('[data-lightbox]', gal), big = $('[data-lightbox-img]', box), cap = $('[data-lightbox-cap]', box), shots = $$('[data-shot]', gal); let at = 0;
    const show = (i) => { at = (i + shots.length) % shots.length; const b = shots[at], im = $('img', b); big.src = b.dataset.full; big.alt = im.alt; cap.textContent = `${(b.closest('figure').querySelector('figcaption') || {}).textContent || im.alt}  ·  ${at + 1} of ${shots.length}`; };
    shots.forEach((b, i) => b.addEventListener('click', () => { show(i); box.showModal(); if (lenis) lenis.stop(); }));
    $('[data-lightbox-prev]', box).addEventListener('click', () => show(at - 1)); $('[data-lightbox-next]', box).addEventListener('click', () => show(at + 1));
    $('[data-lightbox-close]', box).addEventListener('click', () => box.close());
    box.addEventListener('click', (e) => { if (e.target === box) box.close(); }); box.addEventListener('close', () => lenis && lenis.start());
    box.addEventListener('keydown', (e) => { if (e.key === 'ArrowLeft') show(at - 1); if (e.key === 'ArrowRight') show(at + 1); });
  }
}
