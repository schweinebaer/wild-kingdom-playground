// @ts-nocheck: carried over from the earlier demo's site.js as it was; only the wiring to the app is new.
/* The living room on a classic episode page: a period TV set that warms up, shows the film (YouTube, inside the tube), and has working knobs: power, channel, color, volume, captions, rabbit ears. */
import { $$, $, reduce, fine, wide, scrollToEl, listen, nextFrame, wait, onLeave, tplHtml } from '../core';
import { makeSnow } from '../snow';
import { sfx } from '../sfx';
import { go as visit } from '../../app/navigation';

export function initLivingRoom() {
  /* ---------- the living room: a period TV around the classic episode */
  const room = $('[data-room]');
  if (room) {
    const set = $('[data-set]', room), cab = $('.set-cab', set), tube = $('[data-tube]', set), video = $('[data-video]', set), card = $('[data-card]', set), sayEl = $('[data-say]', set), roll = $('[data-roll]', set), dial = $('[data-dial]', set), ears = $('[data-ears]', set);
    const powerBtn = $('[data-power]', set), pauseBtn = $('[data-pause]', set), ccBtn = $('[data-cc]', set), bigBtn = $('[data-big]', set), colorBtn = $('[data-color]', set), colorNote = $('[data-color-note]', set), tuner = $('[data-tuner]', set), left = $('[data-left]', set), volBtns = $$('[data-vol]', set);
    const ds = set.dataset, root = document.documentElement, snow = makeSnow($('[data-snow]', set)), ORIGIN = 'https://www.youtube-nocookie.com', off = ds.off === '1', target = +ds.year, filmStart = +ds.start, filmEnd = +ds.end;
    let power = false, frame = null, heard = false, state = -1, dur = 0, now = 0, vol = 100, cc = false, scrubbing = false, timers = [], sayT = 0, pauseT = 0, angle = parseFloat(dial.style.getPropertyValue('--a')) || 0;
    const after = (ms, fn) => { const t = wait(fn, ms); timers.push(t); return t; };
    const clearAll = () => { timers.forEach(clearTimeout); timers = []; clearTimeout(pauseT); };
    onLeave(() => { root.classList.remove('lights-down', 'tube-big', 'channel'); if (document.fullscreenElement) document.exitFullscreen(); });


    const say = (text, ms = 3200) => { clearTimeout(sayT); sayEl.textContent = text; sayEl.classList.add('is-in'); sayT = wait(() => sayEl.classList.remove('is-in'), ms); };
    const send = (func, args = []) => { if (frame && frame.contentWindow) frame.contentWindow.postMessage(JSON.stringify({ event: 'command', func, args, id: 1, channel: 'widget' }), ORIGIN); };
    const showCard = (kind) => { clearTimeout(pauseT); card.innerHTML = tplHtml($(`template[data-card-${kind}]`, set)); card.dataset.kind = kind; card.hidden = false; };
    const hideCard = () => { card.hidden = true; card.innerHTML = ''; };
    const enable = (on) => { [pauseBtn, ccBtn, tuner, ...volBtns].forEach((b) => { b.disabled = !on || off; }); bigBtn.disabled = !on; };
    const paint = () => {
      if (!dur) { left.textContent = ''; return; }
      const last = filmEnd || dur, span = Math.max(1, last - filmStart);   // the scale covers the original film, not the later intro around it
      if (!scrubbing) tuner.value = Math.round(Math.max(0, Math.min(1, (now - filmStart) / span)) * 1000);
      const at = scrubbing ? filmStart + (tuner.value / 1000) * span : now;
      left.textContent = `${Math.max(0, Math.ceil((last - at) / 60))} min left`;
    };
    const onState = (s) => {
      if (s === state) return; state = s; clearTimeout(pauseT);
      if (s === 1) { hideCard(); pauseBtn.textContent = 'Pause'; set.classList.add('is-rolling'); set.classList.remove('needs-tap'); }
      else if (s === 2) { pauseBtn.textContent = 'Play'; pauseT = wait(() => { if (power && state === 2 && !scrubbing) showCard('pause'); }, 350); }
      else if (s === 0) { pauseBtn.textContent = 'Play'; showCard('end'); }
    };
    const setCaptions = (on) => {
      cc = on; ccBtn.setAttribute('aria-pressed', String(on));
      if (on) { send('loadModule', ['captions']); send('setOption', ['captions', 'track', { languageCode: 'en' }]); } else send('setOption', ['captions', 'track', {}]);
    };
    const unavailable = () => { video.innerHTML = ''; frame = null; enable(false); bigBtn.disabled = false; showCard('standby'); };
    listen(window, 'message', (e) => {
      if (e.origin !== ORIGIN || !frame || e.source !== frame.contentWindow) return;
      let m; try { m = JSON.parse(e.data); } catch (err) { return; }
      if (!m) return;
      if (!heard) { heard = true; setCaptions(false); }   // a clean picture to start with, whatever the browser remembers
      if (m.event === 'onError') return unavailable();
      if (m.event === 'onStateChange' && typeof m.info === 'number') return onState(m.info);
      const i = m.info; if (!i || typeof i !== 'object') return;
      if (typeof i.playerState === 'number') onState(i.playerState);
      if (i.duration > 0) dur = i.duration;
      if (typeof i.currentTime === 'number') now = i.currentTime;
      if (typeof i.volume === 'number') vol = i.volume;
      paint();
    });
    const mountVideo = () => {
      const q = new URLSearchParams({ autoplay: 1, controls: 0, rel: 0, modestbranding: 1, playsinline: 1, iv_load_policy: 3, fs: 0, enablejsapi: 1, hl: 'en', origin: location.origin });
      if (filmStart) q.set('start', filmStart);   // straight to the original opening: its theme is what you hear while the tube warms up
      if (filmEnd) q.set('end', filmEnd);
      frame = document.createElement('iframe'); frame.title = ds.title; frame.referrerPolicy = 'strict-origin-when-cross-origin';
      frame.allow = 'accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share';
      frame.src = `${ORIGIN}/embed/${ds.yt}?${q}`;
      video.append(frame); heard = false;
      let tries = 0; const hello = () => { if (!frame || heard || ++tries > 60) return; frame.contentWindow.postMessage(JSON.stringify({ event: 'listening', id: 1, channel: 'widget' }), ORIGIN); ['onStateChange', 'onError'].forEach((name) => send('addEventListener', [name])); after(250, hello); };
      frame.addEventListener('load', hello, { once: true });
    };
    const rollYear = (ms) => {
      const from = new Date().getFullYear(), start = performance.now();
      const step = (t) => { const k = Math.min(1, (t - start) / ms), e = 1 - Math.pow(1 - k, 3); roll.textContent = k >= 1 ? ds.label : String(Math.round(from + (target - from) * e)); if (k < 1 && set.classList.contains('is-warming')) nextFrame(step); };
      nextFrame(step);
    };
    const clearFuzz = () => { set.classList.remove('is-fuzzy'); ears.classList.remove('is-hint'); if (!cab.classList.contains('is-tuning')) snow.stop(); };
    // Reception was never perfect. Once a session the picture goes soft and somebody has to get up.
    const armFuzz = () => {
      if (reduce || off) return;
      try { if (sessionStorage.getItem('wk-fuzz')) return; } catch (e) { return; }
      after(25000, () => {
        if (state !== 1) return;
        try { if (sessionStorage.getItem('wk-fuzz')) return; } catch (e) { return; }
        try { sessionStorage.setItem('wk-fuzz', '1'); } catch (e) { /* fine */ }
        set.classList.add('is-fuzzy'); ears.classList.add('is-hint'); snow.start(); say('Picture’s going. Somebody jiggle the rabbit ears.', 6500); after(7000, clearFuzz);
      });
    };
    const switchOn = ({ quick = false } = {}) => {
      if (power) return; power = true; clearAll(); hideCard();
      room.classList.add('is-on'); root.classList.add('lights-down'); set.dataset.state = 'warming'; enable(true);
      powerBtn.setAttribute('aria-pressed', 'true'); powerBtn.setAttribute('aria-label', 'Turn off the set');

      if (!quick) { sfx.thunk(); if (!reduce) sfx.hiss(3.8); }
      if (!off) mountVideo();   // on these sets the sound came first and the picture followed, so the video starts behind the warm-up
      const done = () => {
        snow.stop(); set.classList.remove('is-warming', 'is-quick', 'is-snow', 'is-reveal'); root.classList.remove('channel'); set.dataset.state = 'on';
        if (off) return showCard('standby');
        armFuzz();
        if (frame && state !== 1 && state !== 2 && state !== 3) { set.classList.add('needs-tap'); say('Tap the picture to start.', 6000); }
      };
      if (reduce) return done();
      const r = tube.getBoundingClientRect(); if (r.top < 0 || r.bottom > innerHeight) scrollToEl(set, -parseInt(getComputedStyle(root).getPropertyValue('--hdr'), 10) || -70);
      set.classList.add('is-warming');
      if (quick) { set.classList.add('is-quick', 'is-snow'); snow.start(); after(750, () => { set.classList.add('is-reveal'); }); after(2250, done); return; }
      rollYear(1500);
      after(1900, () => { set.classList.add('is-snow'); snow.start(); });
      // the picture comes up slowly out of the snow, like a tube warming; YouTube's own start-up buttons fade away under it
      const t0 = performance.now(), reveal = () => { set.classList.add('is-reveal'); after(2700, done); };
      const ready = () => { if (off || state === 1 || state === 3 || performance.now() - t0 > (fine ? 4200 : 3000)) reveal(); else after(120, ready); };
      after(3000, ready);
    };
    const leaveBig = () => { if (document.fullscreenElement) document.exitFullscreen(); else if (document.webkitFullscreenElement) document.webkitExitFullscreen(); tube.classList.remove('is-big'); root.classList.remove('tube-big'); };
    const isBig = () => !!(document.fullscreenElement || document.webkitFullscreenElement || tube.classList.contains('is-big'));
    const switchOff = ({ quiet = false } = {}) => {
      if (!power) return; power = false; clearAll(); clearFuzz(); if (isBig()) leaveBig();
      if (!quiet) sfx.thunk();
      video.innerHTML = ''; frame = null; state = -1; dur = 0; now = 0; tuner.value = 0; hideCard(); paint(); pauseBtn.textContent = 'Pause'; cc = false; ccBtn.setAttribute('aria-pressed', 'false');
      snow.stop(); set.classList.remove('is-warming', 'is-quick', 'is-snow', 'is-reveal', 'is-fuzzy', 'is-rolling', 'needs-tap'); cab.classList.remove('is-tuning'); roll.textContent = ds.label;
      room.classList.remove('is-on'); root.classList.remove('lights-down', 'channel'); enable(false);
      powerBtn.setAttribute('aria-pressed', 'false'); powerBtn.setAttribute('aria-label', 'Turn on the set');
      if (quiet || reduce) { set.dataset.state = 'off'; return; }
      set.dataset.state = 'collapse'; after(880, () => { set.dataset.state = 'off'; });
    };
    const markChannel = () => { try { sessionStorage.setItem('wk-channel', String(Date.now())); } catch (e) { /* fine */ } };
    const flip = (a, dir) => {
      sfx.click(); angle += dir * 30; dial.style.setProperty('--a', `${angle}deg`);
      if (!power) return void wait(() => { visit(a.href); }, reduce ? 0 : 150);
      markChannel(); clearAll(); video.innerHTML = ''; frame = null; hideCard(); sayEl.classList.remove('is-in');
      if (reduce) return void visit(a.href, { transition: false });
      sfx.hiss(0.5, 0.03); set.classList.add('is-snow', 'is-warming'); snow.start();
      wait(() => { visit(a.href, { transition: false }); }, 300);   // the set stays on: no page transition, the next episode comes up out of the snow
    };
    const setColor = (bw) => {
      room.classList.toggle('is-bw', bw); colorBtn.setAttribute('aria-pressed', String(!bw));
      const old = target < 1975;
      colorNote.textContent = bw ? (old ? 'Only the neighbors had color.' : 'The old set from the basement.') : (target < 1968 ? 'Now you’re the neighbors.' : old ? 'You finally got a color set.' : 'Everybody has color by now.');
    };
    let bw = ds.bw === '1'; try { const v = sessionStorage.getItem('wk-tv-bw'); if (v) bw = v === '1'; } catch (e) { /* fine */ }
    setColor(bw);

    set.addEventListener('click', (e) => {
      const a = e.target.closest('a[data-channel]');
      if (a) { if (e.metaKey || e.ctrlKey || e.shiftKey) return; e.preventDefault(); return flip(a, +a.dataset.channel); }
      if (e.target.matches('.tv-screen') && frame && set.classList.contains('is-rolling')) return send(state === 1 ? 'pauseVideo' : 'playVideo');
      const b = e.target.closest('button'); if (!b) return;
      if (b.matches('[data-power-on]')) { switchOn(); powerBtn.focus({ preventScroll: true }); }
      else if (b.matches('[data-power]')) { if (power) switchOff(); else switchOn(); }
      else if (b.matches('[data-color]')) { sfx.click(); bw = !bw; setColor(bw); try { sessionStorage.setItem('wk-tv-bw', bw ? '1' : '0'); } catch (err) { /* fine */ } }
      else if (b.matches('[data-pause]')) { sfx.click(); send(state === 1 ? 'pauseVideo' : 'playVideo'); }
      else if (b.matches('[data-resume]')) { send('playVideo'); }
      else if (b.matches('[data-cc]')) { sfx.click(); setCaptions(!cc); }
      else if (b.matches('[data-vol]')) { sfx.click(); vol = Math.max(0, Math.min(100, vol + +b.dataset.vol * 15)); send('setVolume', [vol]); if (vol > 0) send('unMute'); say(vol ? `Volume ${Math.round(vol / 10)}` : 'Volume off', 1200); }
      else if (b.matches('[data-big]')) {
        if (isBig()) return leaveBig();
        const native = tube.requestFullscreen || tube.webkitRequestFullscreen, wide = () => { tube.classList.add('is-big'); root.classList.add('tube-big'); };
        if (native && (document.fullscreenEnabled || document.webkitFullscreenEnabled)) { const p = native.call(tube); if (p && p.catch) p.catch(wide); } else wide();
        say('Not so close. You’ll ruin your eyes.', 3600);
      }
      else if (b.matches('[data-big-exit]')) leaveBig();
      else if (b.matches('[data-ears]')) {
        ears.classList.remove('is-wiggle', 'is-hint'); void ears.offsetWidth; ears.classList.add('is-wiggle'); clearFuzz();
        try { sessionStorage.setItem('wk-fuzz', '1'); } catch (err) { /* fine */ }
        if (power && !off && !reduce) { sfx.hiss(0.6, 0.025); set.classList.add('is-snow'); snow.start(); wait(() => { set.classList.remove('is-snow'); if (!set.classList.contains('is-fuzzy')) snow.stop(); }, 480); }
        say('A little to the left…', 1300); wait(() => { say('There! Don’t move.', 2200); }, 1300);
      }
    });
    tuner.addEventListener('input', () => { scrubbing = true; paint(); });
    tuner.addEventListener('change', () => { now = filmStart + (tuner.value / 1000) * Math.max(1, (filmEnd || dur) - filmStart); send('seekTo', [now, true]); scrubbing = false; paint(); });
    listen(window, 'keydown', (e) => { if (e.key === 'Escape' && tube.classList.contains('is-big')) leaveBig(); });
    // Arriving through the channel knob: the set was already on, so it stays on.
    const arrive = () => {
      let flipped = false;
      try { flipped = Date.now() - (+sessionStorage.getItem('wk-channel') || 0) < 10000; wait(() => { try { sessionStorage.removeItem('wk-channel'); } catch (e) { /* fine */ } }, 1600); } catch (e) { /* fine */ }
      if (flipped) { root.classList.add('channel'); switchOn({ quick: true }); }
    };
    arrive();
  }
}
