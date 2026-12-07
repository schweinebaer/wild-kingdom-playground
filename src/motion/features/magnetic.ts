// @ts-nocheck: carried over from the earlier demo's site.js as it was; only the wiring to the app is new.
/* Buttons with [data-magnetic] lean towards the pointer. */
import { $$, G, reduce, fine } from '../core';

export function initMagnetic() {
  if (!fine || reduce) return;
  $$('[data-magnetic]').forEach((b) => {
    const x = G.quickTo(b, 'x', { duration: 0.5, ease: 'power3' }), y = G.quickTo(b, 'y', { duration: 0.5, ease: 'power3' });
    b.addEventListener('pointermove', (e) => { const r = b.getBoundingClientRect(); x((e.clientX - r.left - r.width / 2) * 0.28); y((e.clientY - r.top - r.height / 2) * 0.4); });
    b.addEventListener('pointerleave', () => { x(0); y(0); });
  });
}
