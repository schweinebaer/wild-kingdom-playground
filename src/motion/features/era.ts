// @ts-nocheck: carried over from the earlier demo's site.js as it was; only the wiring to the app is new.
/* "Since 1963": the timeline scrolls sideways while the page is pinned (desktop), or swipes (touch). */
import { $$, $, G, ScrollTrigger, reduce, fine, wide, clamp, wait, sizeObserver } from '../core';

export function initEra() {
  /* ---------- "since 1963": pinned horizontal scroll on desktop, native swipe on touch */
  const era = $('[data-era]');
  if (era) {
    const track = $('[data-era-track]', era), yearEl = $('[data-era-year]', era), bar = $('[data-era-bar]', era), cards = $$('.era-card[data-year]', track);
    let shown = '';
    const update = (p) => {
      bar.style.transform = `scaleX(${clamp(p, 0.04, 1)})`;
      const y = cards[clamp(Math.round(p * (cards.length - 1)), 0, cards.length - 1)].dataset.year;
      if (y !== shown) { shown = y; yearEl.textContent = y; if (G && !reduce) G.fromTo(yearEl, { yPercent: 12, opacity: 0.2 }, { yPercent: 0, opacity: 1, duration: 0.6, ease: 'power3.out', overwrite: true }); }
    };
    if (G && !reduce && fine && wide()) {
      era.classList.add('is-pinned');
      const dist = () => Math.max(0, track.offsetWidth - innerWidth);
      G.to(track, { x: () => -dist(), ease: 'none', scrollTrigger: { trigger: $('.era-pin', era), pin: true, scrub: 0.7, start: 'top top', end: () => '+=' + dist(), invalidateOnRefresh: true, anticipatePin: 1, onUpdate: (s) => update(s.progress) } });
    } else track.addEventListener('scroll', () => update(track.scrollLeft / Math.max(1, track.scrollWidth - track.clientWidth)), { passive: true });
    // the quiz and the TV above it change height as people use them; the pinned timeline has to know where it starts
    if (era.classList.contains('is-pinned') && window.ResizeObserver) {
      let t = 0, first = true;
      const ro = sizeObserver(() => { if (first) { first = false; return; } clearTimeout(t); t = wait(() => ScrollTrigger.refresh(), 200); });
      $$('main > section').filter((el) => el.compareDocumentPosition(era) & Node.DOCUMENT_POSITION_FOLLOWING).forEach((el) => ro.observe(el, { box: 'border-box' }));
    }
  }
}
