// @ts-nocheck: carried over from the earlier demo's site.js as it was; only the wiring to the app is new.
/* The den at the top of the Classic Episodes page: the set is already on, the dial changes the season, "Surprise me" spins it. */
import { $, reduce, fine, nextFrame, wait, viewObserver } from '../core';
import { makeSnow } from '../snow';
import { sfx } from '../sfx';
import { asset } from '../../lib/images';
import { go as visit } from '../../app/navigation';

export function initDen() {
  /* ---------- the den: the set is already on, and the dial changes the season */
  const den = $('[data-den]');
  if (den) {
    const chans = JSON.parse($('[data-den-data]', den).textContent);
    const set = $('[data-den-set]', den), pic = $('[data-den-pic]', set), link = $('[data-den-link]', set), yearEl = $('[data-den-year]', set), meta = $('[data-den-meta]', set), title = $('[data-den-title]', set), whenEl = $('[data-den-when]', set), srEl = $('[data-den-sr]', set);
    const chanEl = $('[data-den-chan]', set), count = $('[data-den-count]', set), knob = $('[data-den-knob]', set), glow = $('[data-den-glow]', den), note = $('[data-den-note]', set), colorBtn = $('[data-den-color]', set), sayEl = $('[data-den-say]', set);
    const snow = makeSnow($('[data-den-snow]', set));
    const angleFor = (y) => -135 + ((Math.min(1988, Math.max(1963, y || 1986)) - 1963) / 25) * 270;
    let ci = 0, ei = 0, auto = !reduce, autoT = 0, hover = false, inView = true, sayT = 0, timers = [], pref = null;
    try { const v = sessionStorage.getItem('wk-tv-bw'); if (v) pref = v === '1'; } catch (e) { /* fine */ }
    const bwFor = (y) => (pref === null ? !!y && y < 1968 : pref);
    const later = (ms, fn) => timers.push(wait(fn, ms));
    const say = (t, ms = 3200) => { clearTimeout(sayT); sayEl.textContent = t; sayEl.classList.add('is-in'); sayT = wait(() => sayEl.classList.remove('is-in'), ms); };
    const paint = () => {
      const c = chans[ci], e = c.e[ei], bw = bwFor(c.y), old = c.y < 1975;
      knob.style.setProperty('--a', `${angleFor(c.y)}deg`);
      chanEl.textContent = c.y ? `${c.n} · ${c.y}` : c.n; count.textContent = `${c.c} episode${c.c === 1 ? '' : 's'}`; yearEl.textContent = c.y || '';
      den.classList.toggle('is-bw', bw && !!e); colorBtn.setAttribute('aria-pressed', String(!bw));
      note.textContent = bw ? (old ? 'Only the neighbors had color.' : 'The old set from the basement.') : (c.y < 1968 ? 'Now you’re the neighbors.' : old ? 'You finally got a color set.' : 'Everybody has color by now.');
      if (!e) {   // a season that is private on YouTube
        pic.src = asset('/img/stand-by.svg'); pic.style.setProperty('--s', 1); meta.textContent = c.n; title.textContent = 'Please stand by'; whenEl.textContent = 'This season isn’t on YouTube right now';
        link.href = '#' + c.k; srEl.textContent = `${c.n} isn’t available right now`; return;
      }
      pic.src = e[3]; pic.style.setProperty('--s', e[4]); glow.src = e[3];
      meta.textContent = `${c.n} · Episode ${e[2]}`; title.textContent = e[1]; whenEl.textContent = `${e[5]} · ${e[6]}`;
      link.href = '/classic-episodes/' + e[0]; srEl.textContent = 'Watch ' + e[1];
    };
    // changing the channel: a burst of snow, the year of the season, then the picture
    const flip = (n, pickEp, { sound = false, ms = 560 } = {}) => {
      ci = (n + chans.length) % chans.length; const c = chans[ci];
      ei = c.e.length ? (pickEp < 0 ? Math.floor(Math.random() * c.e.length) : Math.min(pickEp, c.e.length - 1)) : 0;
      if (sound) sfx.click();
      timers.forEach(clearTimeout); timers = [];
      if (reduce) return paint();
      if (c.e[ei]) new Image().src = c.e[ei][3];
      yearEl.textContent = c.y || ''; set.classList.add('is-flip', 'is-year'); snow.start();
      later(ms * 0.45, paint);
      later(ms, () => { set.classList.remove('is-flip'); snow.stop(); });
      later(ms + 420, () => set.classList.remove('is-year'));
    };
    const tick = () => { clearTimeout(autoT); autoT = wait(() => { if (auto && inView && !hover && !document.hidden) flip(ci + 1, -1); tick(); }, 6500); };
    // first visit of the session: the set warms up and the year rolls back to 1963
    const warm = () => {
      let first = true; try { first = !sessionStorage.getItem('wk-den'); sessionStorage.setItem('wk-den', '1'); } catch (e) { /* fine */ }
      if (!first || reduce) return;
      const from = new Date().getFullYear(), to = chans[0].y || 1963, t0 = performance.now();
      set.classList.add('is-warm', 'is-year'); snow.start();
      const step = (t) => { const k = Math.min(1, (t - t0) / 1500), e = 1 - Math.pow(1 - k, 3); yearEl.textContent = String(Math.round(from + (to - from) * e)); if (k < 1) nextFrame(step); };
      nextFrame(step);
      later(2000, () => { set.classList.remove('is-warm'); snow.stop(); });
      later(2600, () => set.classList.remove('is-year'));
    };
    const surprise = () => {
      auto = false;
      const watchable = chans.map((c, i) => (c.e.length ? i : -1)).filter((i) => i >= 0), target = watchable[Math.floor(Math.random() * watchable.length)];
      let left = 9 + Math.floor(Math.random() * 5), delay = 80;
      const spin = () => {
        const end = --left <= 0;
        flip(end ? target : ci + 1, -1, { sound: true, ms: Math.min(760, Math.max(170, delay * 1.5)) });   // it always stops on something you can watch
        if (end) return void later(900, () => { set.classList.add('is-pick'); say('This one. Click the picture to watch.', 4600); later(2600, () => set.classList.remove('is-pick')); });
        delay *= 1.24; wait(spin, delay);
      };
      spin();
    };
    set.addEventListener('click', (e) => {
      const b = e.target.closest('button'); if (!b) return;
      auto = false;
      if (b.matches('[data-den-dial]')) { flip(ci + 1, 0, { sound: true }); }
      else if (b.matches('[data-den-step]')) { flip(ci + +b.dataset.denStep, 0, { sound: true }); }
      else if (b.matches('[data-den-color]')) { sfx.click(); pref = !bwFor(chans[ci].y); try { sessionStorage.setItem('wk-tv-bw', pref ? '1' : '0'); } catch (err) { /* fine */ } paint(); }
    });
    $('[data-den-dial]', set).addEventListener('keydown', (e) => {
      const d = { ArrowRight: 1, ArrowUp: 1, ArrowLeft: -1, ArrowDown: -1 }[e.key]; if (!d) return;
      e.preventDefault(); auto = false; flip(ci + d, 0, { sound: true });
    });
    $('[data-den-surprise]', den).addEventListener('click', surprise);
    set.addEventListener('pointerenter', () => { hover = true; }); set.addEventListener('pointerleave', () => { hover = false; });
    viewObserver(([en]) => { inView = en.isIntersecting; }, { threshold: 0.3 }).observe(set);
    paint();
    const go = () => { warm(); tick(); };
    go();
  }
}
