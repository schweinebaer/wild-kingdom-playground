// @ts-nocheck: carried over from the earlier demo's site.js as it was; only the wiring to the app is new.
/* Animal Hub: filter by name and by class; the cards glide to their new places. */
import { $$, $, reduce, vt } from '../core';

export function initAnimalHub() {
  /* ---------- animal hub filter */
  const hub = $('[data-hub]');
  if (hub) {
    const q = $('[data-hub-q]', hub), cards = $$('[data-animal]', hub), btns = $$('[data-hub-cls]', hub), empty = $('[data-hub-empty]', hub); let cls = '';
    const run = () => {
      const term = q.value.trim().toLowerCase(); let n = 0;
      cards.forEach((c) => { const ok = (!term || c.dataset.name.includes(term)) && (!cls || (cls === 'threatened' ? /VU|EN|CR/.test(c.dataset.status) : c.dataset.cls === cls)); c.hidden = !ok; if (ok) n++; });
      empty.hidden = n > 0;
    };
    const go = () => {
      if (!document.startViewTransition || reduce) return run();
      cards.forEach((c, i) => { c.style.viewTransitionName = 'animal-' + i; });
      const clear = () => cards.forEach((c) => { c.style.viewTransitionName = ''; }); vt(run).finished.then(clear, clear);
    };
    q.addEventListener('input', go);
    btns.forEach((b) => b.addEventListener('click', () => { cls = b.dataset.hubCls; btns.forEach((x) => x.classList.toggle('is-on', x === b)); go(); }));
  }
}
