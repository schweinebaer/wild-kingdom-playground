// @ts-nocheck: carried over from the earlier demo's site.js as it was; only the wiring to the app is new.
/* The cursor (desktop only): a dot that rings links, grows into a label over anything with data-cursor="Watch",
   stretches with speed, and leaves the footprints of the animal the page is about. The page says which animal
   through <PageMeta track="bear" /> (bubbles for sea life, a winding line for snakes). */
import { $, G, fine, reduce, isIntro, wait, onLeave } from './core';
import { TRACK_ART, trackSvgHtml } from '../components/ui/TrackSvg';

let cur = null, kind = 'paw', art = trackSvgHtml('paw');

/** Once, when the site starts. */
export function startCursor() {
  cur = $('[data-cursor-el]');
  if (!cur || !fine || reduce) { cur = null; return; }
  const dot = $('i', cur), label = $('span', cur);
  const xTo = G.quickTo(cur, 'x', { duration: 0.28, ease: 'power3' }), yTo = G.quickTo(cur, 'y', { duration: 0.28, ease: 'power3' });
  const LIGHT = '.sec-paper, .pod, .ftr-cta, .band, .phero-pod, .search, .post-body, .onair', ORANGE = '.pod, .ftr-cta, .band, .phero-pod, .onair', PICTURE = '.card-media, .split-media, .player, .shot, .polaroid, .host-pic, .tl-img';
  let px = 0, py = 0, vx = 0, vy = 0, seen = false;
  addEventListener('pointermove', (e) => {
    if (!seen) { seen = true; px = e.clientX; py = e.clientY; G.set(cur, { x: px, y: py }); cur.classList.add('ready'); }
    xTo(e.clientX); yTo(e.clientY); vx += e.clientX - px; vy += e.clientY - py; px = e.clientX; py = e.clientY;
    leaveTrack(e);
  }, { passive: true });
  G.ticker.add(() => { // squash and stretch along the direction of travel
    vx *= 0.8; vy *= 0.8; const sp = Math.min(Math.hypot(vx, vy) / 110, 0.85);
    dot.style.transform = cur.classList.contains('on') || sp < 0.04 ? '' : `rotate(${Math.atan2(vy, vx)}rad) scale(${1 + sp}, ${1 - sp * 0.3})`;
  });
  document.addEventListener('pointerover', (e) => {
    const el = e.target; if (!el.closest) return;
    const t = el.closest('[data-cursor]'); if (t) label.textContent = t.dataset.cursor;
    cur.classList.toggle('on', !!t);
    cur.classList.toggle('link', !t && !!el.closest('a, button, summary, label, [role="tab"], [role="option"]'));
    cur.classList.toggle('dark', !!el.closest(ORANGE));
    cur.classList.toggle('away', !!el.closest('iframe, input, textarea, select'));
  });
  document.documentElement.addEventListener('pointerleave', () => cur.classList.add('away'));
  document.documentElement.addEventListener('pointerenter', () => cur.classList.remove('away'));
  addEventListener('scroll', () => cur.classList.remove('on'), { passive: true });

  // tracks
  const layer = document.createElement('div'); layer.className = 'tracks'; layer.setAttribute('aria-hidden', 'true'); document.body.append(layer);
  const stride = () => ({ water: 46, snake: 15, round: 100, bird: 58 }[kind] || 68);
  let tx, ty, walked = 0, side = 1, alive = 0, n = 0;
  function leaveTrack(e) {
    if (tx === undefined) { tx = e.clientX; ty = e.clientY; return; }
    const dx = e.clientX - tx, dy = e.clientY - ty, d = Math.hypot(dx, dy); if (d < 3) return;
    walked += d; tx = e.clientX; ty = e.clientY;
    if (walked < stride() || alive > 44 || cur.classList.contains('on') || cur.classList.contains('away') || (e.target.closest && e.target.closest('[data-room], [data-den], [data-notrack]'))) return;
    walked = 0; side = -side; n++;
    const el = document.createElement('span'), tg = e.target.closest ? e.target : null;
    el.className = `trk trk-${kind}${tg && tg.closest(LIGHT) && !tg.closest(PICTURE) ? ' on-light' : ''}`;
    const ux = -dy / d, uy = dx / d; // unit vector across the direction of travel
    if (kind === 'snake') { const o = Math.sin(n * 0.6) * 10; el.style.transform = `translate(${e.clientX + ux * o}px, ${e.clientY + uy * o}px)`; }
    else if (kind === 'water') { el.innerHTML = art; el.style.transform = `translate(${e.clientX + (Math.random() - 0.5) * 26}px, ${e.clientY + (Math.random() - 0.5) * 16}px) scale(${0.55 + Math.random() * 0.7})`; }
    else { el.innerHTML = art; const o = (kind === 'round' ? 16 : 10) * side; el.style.transform = `translate(${e.clientX + ux * o}px, ${e.clientY + uy * o}px) rotate(${Math.atan2(dy, dx) + Math.PI / 2}rad)`; }
    layer.append(el); alive++;
    el.addEventListener('animationend', () => { el.remove(); alive--; }, { once: true });
  }
}

/** For every page: which footprints, and on an animal's own page a short hint that the mouse leaves them. */
export function pageCursor() {
  if (!cur) return;
  kind = TRACK_ART[document.body.dataset.track] ? document.body.dataset.track : 'paw'; art = trackSvgHtml(kind);
  cur.classList.remove('on', 'link', 'dark');
  const who = $('.animal h1');
  if (who) {
    const toast = document.createElement('div'); toast.className = 'track-toast';
    const name = who.textContent.replace(/\s+/g, ' ').trim().toLowerCase();
    toast.innerHTML = art + `<span>${kind === 'water' ? `Move your mouse: the ${name} leaves only ripples` : kind === 'snake' ? `Move your mouse to leave a ${name} trail` : `Move your mouse to leave ${name} tracks`}</span>`;
    document.body.append(toast);
    wait(() => toast.classList.add('in'), isIntro() ? 2200 : 1300); wait(() => toast.classList.remove('in'), 7500);
    onLeave(() => toast.remove());
  }
}
