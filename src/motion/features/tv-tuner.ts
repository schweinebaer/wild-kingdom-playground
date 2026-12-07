// @ts-nocheck: carried over from the earlier demo's site.js as it was; only the wiring to the app is new.
/* The retro TV on the home page: seasons on the buttons, episodes in the list, a burst of snow between channels. */
import { $$, $, reduce, fine, wait } from '../core';
import { makeSnow } from '../snow';
import { asset } from '../../lib/images';

export function initTvTuner() {
  /* ---------- retro TV tuner */
  const tv = $('[data-tv]');
  if (tv) {
    const data = JSON.parse($('[data-tv-data]').textContent);
    const box = $('.tv', tv), img = $('[data-tv-img]', tv), link = $('[data-tv-link]', tv), title = $('[data-tv-title]', tv), meta = $('[data-tv-meta]', tv), list = $('[data-tv-list]', tv), cv = $('[data-tv-static]', tv), btns = $$('[data-tv-season]', tv);
    const snow = makeSnow(cv); let timer = 0, season = 0;
    const thumb = (e) => (e[5] ? asset('/img/stand-by.svg') : e[3]);
    const show = (si, ei, instant) => {
      const s = data[si], e = s.e[ei]; if (!e) return;
      const apply = () => { img.src = thumb(e); img.style.setProperty('--s', e[5] ? 1 : e[4]); box.classList.toggle('is-bw', !!e[6] && !e[5]); link.href = '/classic-episodes/' + e[0]; link.setAttribute('aria-label', 'Play ' + e[1]); title.textContent = e[1]; meta.textContent = `${s.n} · Episode ${e[2]}`; $$('a', list).forEach((a, n) => a.classList.toggle('is-on', n === ei)); };
      clearTimeout(timer); snow.stop();
      if (instant || reduce) { box.classList.remove('is-tuning'); return apply(); }
      new Image().src = thumb(e); box.classList.add('is-tuning'); snow.start();
      timer = wait(() => { apply(); snow.stop(); box.classList.remove('is-tuning'); }, 380);
    };
    const pick = (si, ei = 0, instant = false) => {
      season = si; btns.forEach((b, n) => b.setAttribute('aria-selected', String(n === si)));
      list.innerHTML = data[si].e.map((e, n) => `<li><a href="/classic-episodes/${e[0]}" data-ep="${n}"><small>${String(e[2]).padStart(2, '0')}</small><span></span></a></li>`).join('');
      $$('a span', list).forEach((sp, n) => { sp.textContent = data[si].e[n][1]; });
      list.scrollTop = 0; show(si, ei, instant);
      const on = $('a.is-on', list); if (on && ei) list.scrollTop = on.offsetTop - list.offsetTop - 60;
    };
    btns.forEach((b, i) => b.addEventListener('click', () => { pick(i); }));
    list.addEventListener('pointerover', (e) => { const a = e.target.closest('a[data-ep]'); if (a && fine && !a.classList.contains('is-on')) show(season, +a.dataset.ep); });
    list.addEventListener('focusin', (e) => { const a = e.target.closest('a[data-ep]'); if (a) show(season, +a.dataset.ep, true); });
    $('[data-tv-random]', tv).addEventListener('click', () => { const si = Math.floor(Math.random() * data.length); pick(si, Math.floor(Math.random() * data[si].e.length)); });
    pick(0, 0, true);
  }
}
