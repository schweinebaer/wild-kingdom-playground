// @ts-nocheck: carried over from the earlier demo's site.js as it was; only the wiring to the app is new.
/* The journeys on the Protecting the Wild page: a dotted globe that flies from stop to stop as the chapters scroll by. It can be dragged. */
import { $$, $, reduce, fine, wide, clamp, nextFrame, wait, viewObserver, pageAlive } from '../core';

export function initGlobe() {
  /* ---------- the journeys: a dotted globe that flies from stop to stop as the chapters scroll by */
  const jr = $('[data-jrny]');
  if (jr) {
    const gbox = $('[data-globe]', jr), cv = $('[data-globe-cv]', gbox), pinsEl = $('[data-globe-pins]', gbox), nowEl = $('[data-globe-now]', gbox);
    const chs = JSON.parse($('[data-jrny-data]', jr).textContent), chEls = $$('[data-ch]', jr), ctx = cv.getContext('2d'), RAD = Math.PI / 180;
    const vec = (la, lo) => [Math.cos(la * RAD) * Math.cos(lo * RAD), Math.cos(la * RAD) * Math.sin(lo * RAD), Math.sin(la * RAD)];
    const toLL = (v) => [Math.asin(clamp(v[2], -1, 1)) / RAD, Math.atan2(v[1], v[0]) / RAD];
    const dot3 = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
    const angle = (a, b) => Math.acos(clamp(dot3(a, b), -1, 1));
    const slerp = (a, b, t) => { const w = angle(a, b); if (w < 1e-4) return a.slice(); const s = Math.sin(w), k1 = Math.sin((1 - t) * w) / s, k2 = Math.sin(t * w) / s; const v = [a[0] * k1 + b[0] * k2, a[1] * k1 + b[1] * k2, a[2] * k1 + b[2] * k2], n = Math.hypot(...v); return [v[0] / n, v[1] / n, v[2] / n]; };
    const stops = chs.map((c) => c.map(([n, la, lo]) => ({ n, v: vec(la, lo) })));
    const all = stops.flat();
    const tag = document.createElement('span'); tag.className = 'gpin'; tag.style.opacity = '0'; pinsEl.append(tag);
    let land = null, view = vec(30, -100), visible = false, raf = 0, S = 0, dpr = 1, chap = -1, here = null, seq = 0, flight = null, arcs = [], spinning = !reduce, dragging = false, last = 0, px = 0, py = 0;
    const kick = () => { if (!raf && visible) raf = nextFrame(draw); };
    function draw(now) {
      raf = 0; if (!visible) return;
      const idle = !flight && !dragging && !spinning;
      if (idle && now - last < 48) { raf = nextFrame(draw); return; }   // a slow pulse only needs ~20 frames a second
      last = now;
      const cw = cv.clientWidth; if (!cw) return;
      const d = Math.min(2, devicePixelRatio || 1); if (Math.round(cw * d) !== S || d !== dpr) { dpr = d; S = Math.round(cw * d); cv.width = cv.height = S; }
      if (spinning && !dragging) { const [la, lo] = toLL(view); view = vec(la, lo + 0.07); }
      if (flight) {
        const k = Math.min(1, (now - flight.t0) / flight.dur), e = k < 0.5 ? 2 * k * k : 1 - Math.pow(-2 * k + 2, 2) / 2;
        flight.k = e; view = slerp(flight.from, flight.b, e);
        if (k >= 1) { const f = flight; flight = null; if (f.a) arcs.push({ a: f.a, b: f.b, dim: f.dim }); if (f.done) f.done(); }
      }
      const [la0, lo0] = toLL(view), sl = Math.sin(la0 * RAD), cl = Math.cos(la0 * RAD), so = Math.sin(lo0 * RAD), co = Math.cos(lo0 * RAD);
      const R1 = [-so, co, 0], U1 = [-sl * co, -sl * so, cl], F1 = [cl * co, cl * so, sl];
      const c = S / 2, R = S * 0.43;
      const proj = (v, lift = 1) => { const x = dot3(v, R1) * lift, y = dot3(v, U1) * lift, z = dot3(v, F1) * lift; return { x: c + x * R, y: c - y * R, z, vis: z > 0 || x * x + y * y > 1 }; };
      ctx.clearRect(0, 0, S, S);
      const halo = ctx.createRadialGradient(c, c, R * 0.96, c, c, R * 1.18); halo.addColorStop(0, 'rgba(246,138,70,.22)'); halo.addColorStop(1, 'rgba(246,138,70,0)');
      ctx.fillStyle = halo; ctx.fillRect(0, 0, S, S);
      const body = ctx.createRadialGradient(c - R * 0.35, c - R * 0.4, R * 0.08, c, c, R); body.addColorStop(0, '#21402d'); body.addColorStop(1, '#08100b');
      ctx.fillStyle = body; ctx.beginPath(); ctx.arc(c, c, R, 0, Math.PI * 2); ctx.fill();
      if (land) {
        const sz = Math.max(0.9, R / 260);
        for (let b = 0; b < 4; b++) {
          const lo = b / 4, hi = (b + 1) / 4; ctx.beginPath();
          for (let i = 0; i < land.length; i += 3) {
            const X = land[i], Y = land[i + 1], Z = land[i + 2], z = X * F1[0] + Y * F1[1] + Z * F1[2];
            if (z <= lo || z > hi) continue;
            const sx = c + (X * R1[0] + Y * R1[1] + Z * R1[2]) * R, sy = c - (X * U1[0] + Y * U1[1] + Z * U1[2]) * R, r = sz * (0.75 + z * 0.55);
            ctx.moveTo(sx + r, sy); ctx.arc(sx, sy, r, 0, Math.PI * 2);
          }
          ctx.fillStyle = `rgba(245,238,227,${0.14 + b * 0.19})`; ctx.fill();
        }
      }
      ctx.strokeStyle = 'rgba(246,138,70,.32)'; ctx.lineWidth = dpr; ctx.beginPath(); ctx.arc(c, c, R, 0, Math.PI * 2); ctx.stroke();
      // the routes: great circles lifted off the surface
      const route = (a, b, k, alpha) => {
        const w = angle(a, b); if (w < 0.004) return null; const lift = Math.min(0.3, 0.05 + w * 0.17), n = Math.max(10, Math.ceil(56 * w)), m = Math.floor(n * k);
        ctx.beginPath(); let pen = false, p = null;
        for (let i = 0; i <= m + 1; i++) { const t = Math.min(k, i / n); p = proj(slerp(a, b, t), 1 + lift * Math.sin(Math.PI * t)); if (p.vis) { if (pen) ctx.lineTo(p.x, p.y); else ctx.moveTo(p.x, p.y); pen = true; } else pen = false; }
        ctx.strokeStyle = `rgba(246,138,70,${alpha})`; ctx.lineWidth = 2.2 * dpr; ctx.setLineDash(alpha < 0.6 ? [5 * dpr, 6 * dpr] : []); ctx.stroke(); ctx.setLineDash([]);
        return p;
      };
      arcs.forEach((r) => route(r.a, r.b, 1, r.dim ? 0.4 : 0.92));
      if (flight && flight.a) { const head = route(flight.a, flight.b, flight.k, flight.dim ? 0.5 : 0.95); if (head && head.vis) { ctx.fillStyle = '#ffd9b8'; ctx.shadowColor = '#f68a46'; ctx.shadowBlur = 16 * dpr; ctx.beginPath(); ctx.arc(head.x, head.y, 3.6 * dpr, 0, Math.PI * 2); ctx.fill(); ctx.shadowBlur = 0; } }
      // every place on the map, the current chapter's brighter, the current stop pulsing
      const mine = chap >= 0 ? stops[chap] : [];
      all.forEach((s) => { const p = proj(s.v); if (p.z <= 0) return; const on = mine.includes(s); ctx.fillStyle = on ? '#f68a46' : 'rgba(246,138,70,.5)'; ctx.beginPath(); ctx.arc(p.x, p.y, (on ? 4.2 : 2.4) * dpr * (0.6 + p.z * 0.4), 0, Math.PI * 2); ctx.fill(); });
      if (here) {
        const p = proj(here.v);
        if (p.z > 0) {
          const t = (now / 1400) % 1; ctx.strokeStyle = `rgba(246,138,70,${1 - t})`; ctx.lineWidth = 2 * dpr; ctx.beginPath(); ctx.arc(p.x, p.y, (6 + t * 22) * dpr, 0, Math.PI * 2); ctx.stroke();
          ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(p.x, p.y, 3.4 * dpr, 0, Math.PI * 2); ctx.fill();
          tag.style.transform = `translate(${(p.x / dpr).toFixed(1)}px, ${(p.y / dpr).toFixed(1)}px)`; tag.style.opacity = flight ? '0' : '1';
        } else tag.style.opacity = '0';
      }
      raf = nextFrame(draw);
    }
    const mark = (ci, si) => {
      $$('[data-stop]', chEls[ci]).forEach((b, n) => b.classList.toggle('is-on', n === si));
      const s = stops[ci][si]; tag.textContent = s.n;
      nowEl.innerHTML = ''; const b = document.createElement('b'); b.textContent = `Stop ${si + 1} of ${stops[ci].length}`; nowEl.append(b, s.n);
    };
    const flyTo = (ci, si, done) => {
      const to = stops[ci][si], from = here; mark(ci, si); spinning = false;
      const w = angle(view, to.v), a = from && from !== to ? from.v : null;
      here = to;
      if (reduce || w < 0.003) { view = to.v.slice(); if (a) arcs.push({ a, b: to.v, dim: si === 0 }); kick(); if (done) done(); return; }
      flight = { a, b: to.v, dim: si === 0, from: view.slice(), t0: performance.now(), dur: 700 + Math.min(1, w / Math.PI) * 1900, k: 0, done }; kick();
    };
    const play = (ci, from = 0) => {
      const my = ++seq; arcs = []; flight = null;
      const hop = (si) => { if (my !== seq || si >= stops[ci].length) return; flyTo(ci, si, () => { if (my === seq && si + 1 < stops[ci].length) wait(() => hop(si + 1), reduce ? 0 : 700); }); };
      hop(from);
    };
    const activate = (ci) => { if (ci === chap) return; chap = ci; chEls.forEach((el, i) => el.classList.toggle('is-on', i === ci)); play(ci); };
    const chIO = viewObserver((es) => es.forEach((e) => { if (e.isIntersecting) activate(+e.target.dataset.ch); }), { rootMargin: wide() && innerWidth >= 1000 ? '-46% 0px -46% 0px' : '-66% 0px -30% 0px' });
    chEls.forEach((el) => chIO.observe(el));
    jr.addEventListener('click', (e) => {
      const b = e.target.closest('[data-stop]'); if (!b) return;
      const ci = +b.closest('[data-ch]').dataset.ch; seq++; flight = null;
      if (ci !== chap) { chap = ci; chEls.forEach((el, i) => el.classList.toggle('is-on', i === ci)); arcs = []; }
      flyTo(ci, +b.dataset.stop);
    });
    cv.addEventListener('pointerdown', (e) => { dragging = true; spinning = false; seq++; flight = null; px = e.clientX; py = e.clientY; cv.classList.add('is-drag'); try { cv.setPointerCapture(e.pointerId); } catch (err) { /* fine */ } kick(); });
    cv.addEventListener('pointermove', (e) => {
      if (!dragging) return; const dx = e.clientX - px, dy = e.clientY - py, k = 180 / Math.max(200, cv.clientWidth); px = e.clientX; py = e.clientY;
      const [la, lo] = toLL(view); view = vec(clamp(la + dy * k, -60, 75), lo - dx * k);
    });
    const endDrag = () => { dragging = false; cv.classList.remove('is-drag'); };
    cv.addEventListener('pointerup', endDrag); cv.addEventListener('pointercancel', endDrag); cv.addEventListener('lostpointercapture', endDrag);
    viewObserver(([e]) => { visible = e.isIntersecting; kick(); }, { rootMargin: '100px' }).observe(gbox);
    const alive = pageAlive();
    import('../../data/globe-land.json').then((m) => {
      if (!alive()) return;
      const a = m.default;
      land = new Float32Array((a.length / 2) * 3);
      for (let i = 0, j = 0; i < a.length; i += 2, j += 3) { const v = vec(a[i] / 10, a[i + 1] / 10); land[j] = v[0]; land[j + 1] = v[1]; land[j + 2] = v[2]; }
      kick();
    }).catch(() => { /* the chapters still work without the dots */ });
  }
}
