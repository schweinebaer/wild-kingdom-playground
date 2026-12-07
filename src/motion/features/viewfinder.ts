// @ts-nocheck: carried over from the earlier demo's site.js as it was; only the wiring to the app is new.
/* Camera viewfinder ([data-vf]): a running timecode, and an autofocus frame that locks on to the hosts and animals in the picture (spots come from a JSON block next to it). */
import { $$, $, G, reduce, fine, nextFrame, wait, viewObserver } from '../core';

export function initViewfinder() {
  /* ---------- camera viewfinder: a running timecode, and autofocus that locks on to the hosts and the animals */
  const COPY = '.vf-copy .kicker, .vf-copy h1, .vf-copy .hero-lede, .vf-copy .hero-cta > *';
  $$('[data-vf]').forEach((vf) => {
    const pic = $('[data-vf-img]', vf), focus = $('[data-vf-focus]', vf), label = $('[data-vf-label]', vf), tc = $('[data-vf-tc]', vf), hero = vf.classList.contains('vf');
    const spots = JSON.parse(($('[data-vf-spots]', vf) || { textContent: '[]' }).textContent);
    let seen = false, tcRaf = 0;
    const t0 = performance.now(), p2 = (n) => String(n).padStart(2, '0');
    const runTc = (t) => { const f = Math.floor((t - t0) / (1000 / 24)), sec = Math.floor(f / 24); tc.textContent = `00:${p2(Math.floor(sec / 60) % 60)}:${p2(sec % 60)}:${p2(f % 24)}`; tcRaf = seen ? nextFrame(runTc) : 0; };
    viewObserver(([e]) => { seen = e.isIntersecting; if (seen && tc && !reduce && !tcRaf) tcRaf = nextFrame(runTc); }).observe(vf);
    if (!focus || !pic || reduce || !spots.length) return;
    let x = -999, y = -999, w = 150, h = 110, tx = 0, ty = 0, tw = 150, th = 110, lock, pointer = false, raf = 0, autoT = 0, autoI = 0;
    // where each spot sits on screen right now (the picture is cropped with object-fit: cover, and drifts like a handheld camera)
    const map = () => {
      if (!pic.naturalWidth || /mobile/.test(pic.currentSrc)) return null;
      const r = pic.getBoundingClientRect(), v = vf.getBoundingClientRect(), pos = getComputedStyle(pic).objectPosition.split(' ').map(parseFloat);
      const sc = Math.max(r.width / pic.naturalWidth, r.height / pic.naturalHeight), W = pic.naturalWidth * sc, H = pic.naturalHeight * sc;
      const ox = r.left - v.left + (r.width - W) * ((pos[0] ?? 50) / 100), oy = r.top - v.top + (r.height - H) * ((pos[1] ?? 50) / 100);
      const keep = $$(hero ? COPY : '.split-badge', vf).map((el) => { const b = el.getBoundingClientRect(); return [b.left - v.left - 30, b.top - v.top - 30, b.right - v.left + 30, b.bottom - v.top + 30]; });
      return (s) => { const p = { x: ox + s.x * W, y: oy + s.y * H, r: s.r * W }; p.ok = p.x > 50 && p.x < v.width - 50 && p.y > (hero ? 140 : 60) && p.y < v.height - 40 && !keep.some((k) => p.x > k[0] && p.x < k[2] && p.y > k[1] && p.y < k[3]); return p; };
    };
    const setLock = (s) => {
      if (lock === s) return; lock = s; focus.classList.toggle('is-lock', !!s);
      label.textContent = s ? s.t : 'AF';
      if (s) { const sm = document.createElement('small'); sm.textContent = s.s; label.append(sm); }
      if (s && s.href) { focus.href = s.href; focus.dataset.cursor = 'Meet'; } else { focus.removeAttribute('href'); delete focus.dataset.cursor; }
    };
    const loop = () => {
      raf = 0; const k = 0.2;
      x += (tx - x) * k; y += (ty - y) * k; w += (tw - w) * k; h += (th - h) * k;
      focus.style.setProperty('--x', `${x.toFixed(1)}px`); focus.style.setProperty('--y', `${y.toFixed(1)}px`); focus.style.setProperty('--fw', `${w.toFixed(1)}px`); focus.style.setProperty('--fh', `${h.toFixed(1)}px`);
      if (hero) { vf.style.setProperty('--fx', `${x.toFixed(1)}px`); vf.style.setProperty('--fy', `${y.toFixed(1)}px`); vf.style.setProperty('--fr', `${(Math.max(w, h) * 0.6).toFixed(1)}px`); }
      if (Math.abs(tx - x) + Math.abs(ty - y) + Math.abs(tw - w) + Math.abs(th - h) > 0.6) raf = nextFrame(loop);
    };
    const go = () => { if (!raf) raf = nextFrame(loop); };
    const lockOn = (s, p) => { if (x < -900) { x = p.x; y = p.y; } tx = p.x; ty = p.y; tw = p.r * 2.1; th = p.r * 2.5; setLock(s); focus.classList.toggle('is-up', p.y > vf.clientHeight * 0.55); vf.classList.add('has-focus'); go(); };
    const aim = (px, py) => {
      const m = map(); let best = null, bd = 1e9;
      if (m) spots.forEach((s) => { const p = m(s); const d = Math.hypot(p.x - px, p.y - py); if (p.ok && d < p.r + 44 && d < bd) { bd = d; best = [s, p]; } });
      if (best) return lockOn(best[0], best[1]);
      if (x < -900) { x = px; y = py; }
      tx = px; ty = py; tw = hero ? 150 : 110; th = hero ? 110 : 82; setLock(null); focus.classList.toggle('is-up', py > vf.clientHeight * 0.55); vf.classList.add('has-focus'); go();
    };
    if (fine) {
      vf.addEventListener('pointermove', (e) => {
        if (e.target.closest(`${COPY}, .split-badge`)) { pointer = false; vf.classList.remove('has-focus'); setLock(null); return; }   // keep the headline clear
        const v = vf.getBoundingClientRect(); pointer = true; aim(e.clientX - v.left, e.clientY - v.top);
      });
      vf.addEventListener('pointerleave', () => { pointer = false; vf.classList.remove('has-focus'); setLock(null); });
    }
    // nobody pointing: the camera finds its own subjects, one after another
    const auto = () => {
      clearTimeout(autoT); autoT = wait(auto, 2900);
      if (pointer || !seen || document.hidden) return;
      const m = map(); if (!m) return;
      const vis = spots.map((s) => [s, m(s)]).filter(([, p]) => p.ok); if (!vis.length) return;
      const [s, p] = vis[autoI++ % vis.length]; lockOn(s, p);
    };
    autoT = wait(auto, hero ? 1800 : 1200);
    if (hero && G) G.to($('.vf-copy', vf), { yPercent: -16, opacity: 0, ease: 'none', scrollTrigger: { trigger: vf, start: '12% top', end: '72% top', scrub: true } });
  });
}
