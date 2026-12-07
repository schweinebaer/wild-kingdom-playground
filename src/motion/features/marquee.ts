// @ts-nocheck: carried over from the earlier demo's site.js as it was; only the wiring to the app is new.
/* The orange band of running text speeds up and turns around with the scroll. */
import { $, G, ScrollTrigger, reduce, clamp } from '../core';

export function initMarquee() {
  /* ---------- marquee reacts to scroll speed and direction */
  const band = $('.band-track');
  if (band && G && !reduce && band.getAnimations) {
    const anim = band.getAnimations()[0]; const rate = { v: 1 };
    if (anim) ScrollTrigger.create({ onUpdate: (s) => { const v = s.getVelocity(); G.to(rate, { v: clamp(1 + Math.abs(v) / 260, 1, 9) * (v < 0 ? -1 : 1), duration: 0.25, overwrite: true, onUpdate: () => { anim.playbackRate = rate.v; }, onComplete: () => G.to(rate, { v: 1, duration: 1.4, onUpdate: () => { anim.playbackRate = rate.v; } }) }); } });
  }
}
