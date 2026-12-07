// @ts-nocheck: carried over from the earlier demo's site.js as it was; only the wiring to the app is new.
/* 404 page: the pointer is a flashlight; without a pointer the beam wanders on its own. */
import { $, reduce, nextFrame } from '../core';

export function initTorch() {
  /* ---------- 404: the pointer is a flashlight; without a pointer the beam wanders on its own */
  const torch = $('[data-torch]');
  if (torch) {
    const dark = $('.torch-dark', torch); let moved = false;
    torch.addEventListener('pointermove', (e) => { moved = true; const r = torch.getBoundingClientRect(); dark.style.setProperty('--mx', e.clientX - r.left + 'px'); dark.style.setProperty('--my', e.clientY - r.top + 'px'); });
    if (!reduce) { const wander = (t) => { if (moved) return; dark.style.setProperty('--mx', 50 + Math.sin(t / 2300) * 34 + '%'); dark.style.setProperty('--my', 46 + Math.sin(t / 1500) * 30 + '%'); nextFrame(wander); }; nextFrame(wander); }
  }
}
