// @ts-nocheck: carried over from the earlier demo's site.js as it was; only the wiring to the app is new.
/* Card rails ([data-rail]): drag with the mouse, throw, or use the arrow buttons. */
import { $$, $, reduce, fine, listen, nextFrame } from '../core';

export function initRails() {
  /* ---------- rails: drag with the mouse, arrow buttons */
  $$('[data-rail]').forEach((wrap) => {
    const rail = $('.rail', wrap), prev = $('[data-rail-prev]', wrap), next = $('[data-rail-next]', wrap);
    const sync = () => { prev.disabled = rail.scrollLeft < 8; next.disabled = rail.scrollLeft > rail.scrollWidth - rail.clientWidth - 8; };
    rail.addEventListener('scroll', sync, { passive: true }); sync();
    const step = (d) => rail.scrollBy({ left: d * rail.clientWidth * 0.82, behavior: reduce ? 'auto' : 'smooth' });
    prev.addEventListener('click', () => step(-1)); next.addEventListener('click', () => step(1));
    if (!fine) return;
    let down = false, x0 = 0, s0 = 0, moved = 0, vel = 0, lastX = 0, mom = 0;
    rail.addEventListener('pointerdown', (e) => { if (e.button) return; down = true; moved = 0; x0 = lastX = e.clientX; s0 = rail.scrollLeft; vel = 0; cancelAnimationFrame(mom); });
    listen(window, 'pointermove', (e) => { if (!down) return; const dx = e.clientX - x0; moved = Math.max(moved, Math.abs(dx)); if (moved > 6) { rail.classList.add('is-drag'); rail.scrollLeft = s0 - dx; vel = e.clientX - lastX; lastX = e.clientX; } });
    listen(window, 'pointerup', () => {
      if (!down) return; down = false; if (!rail.classList.contains('is-drag')) return;
      const glide = () => { rail.scrollLeft -= vel; vel *= 0.93; if (Math.abs(vel) > 0.6) mom = nextFrame(glide); else rail.classList.remove('is-drag'); };
      glide();
    });
    rail.addEventListener('click', (e) => { if (moved > 6) { e.preventDefault(); e.stopPropagation(); } }, true);
    rail.addEventListener('dragstart', (e) => e.preventDefault());
  });
}
