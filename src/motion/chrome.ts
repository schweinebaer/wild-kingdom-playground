// @ts-nocheck: carried over from the earlier demo's site.js as it was; only the wiring to the app is new.
/* The parts of the motion layer that belong to the frame around the pages (header, menu, search, footer, notice)
   and therefore start once, not per page. */
import { $, $$, G, ScrollTrigger, reduce, fine, wide, lenis, startLenis, scrollToEl, escH } from './core';
import { startCursor } from './cursor';
import { startLinks } from '../app/links';
import { hooks, linkPath } from '../app/navigation';
import * as db from '../data/content';
import { postUrl, epUrl } from '../data/site';
import { rs } from '../lib/images';

/* ---------- real film frames: when YouTube has no large frame for a video, use the small one */
const frameFallback = (im) => {
  const m = /^https:\/\/i\.ytimg\.com\/vi\/([\w-]{11})\/(maxres2|sd2)\.jpg$/.exec(im.currentSrc || im.src || '');
  if (!m || im.dataset.fb) return; im.dataset.fb = '1'; im.style.setProperty('--s', '1.3334'); im.src = `https://i.ytimg.com/vi/${m[1]}/hq2.jpg`;
};
const missing = (im) => im.complete && (!im.naturalWidth || (im.naturalWidth === 120 && im.naturalHeight === 90));   // YouTube answers a missing frame with a 120x90 grey picture

export function startChrome() {
  startLenis();
  $$('.search-results, .menu').forEach((el) => el.setAttribute('data-lenis-prevent', ''));
  // the game page asks one thing of this script: hold the smooth scrolling still during a round
  addEventListener('wk-scroll', (e) => { if (lenis) { if (e.detail === 'stop') lenis.stop(); else lenis.start(); } });
  // the snake around the header button hurries when someone comes near
  const wrestleLink = $('[data-wrestle-link]');
  if (wrestleLink && wrestleLink.getAnimations) {
    const hurry = (r) => wrestleLink.getAnimations({ subtree: true }).forEach((a) => { if (String(a.animationName).startsWith('slither')) a.updatePlaybackRate(r); });
    wrestleLink.addEventListener('pointerenter', () => hurry(3.4)); wrestleLink.addEventListener('pointerleave', () => hurry(1));
  }
  // links inside a page (<a href="#journeys">): scroll there
  document.addEventListener('click', (e) => {
    const a = e.target.closest('a[href^="#"]');
    if (!a || a.getAttribute('href')[1] === '/') return;   // "#/…" leads to another page (src/app/links.ts)
    e.preventDefault();
    const t = document.getElementById(a.getAttribute('href').slice(1));
    if (t) { if (t.tagName === 'DETAILS') t.open = true; scrollToEl(t); }
  });

  /* ---------- the prototype notice: shown once per browser and has to be accepted (markup: components/layout/PrototypeNotice.tsx) */
  const notice = $('[data-notice]');
  if (notice) {
    let accepted = false; try { accepted = localStorage.getItem('wk-prototype-ok') === '1'; } catch (e) { /* storage blocked: ask every time */ }
    if (!accepted) {
      const show = () => { if (notice.open) return; notice.showModal(); if (lenis) lenis.stop(); $('[data-notice-ok]', notice).focus(); };
      show(); // straight away: the page behind stays hidden until the notice is accepted
      notice.addEventListener('cancel', (e) => e.preventDefault());
      // browsers let Escape through before the first interaction, so a notice closed any other way comes straight back
      notice.addEventListener('close', () => { if (!accepted) requestAnimationFrame(show); });
      $('[data-notice-ok]', notice).addEventListener('click', () => { accepted = true; try { localStorage.setItem('wk-prototype-ok', '1'); } catch (e) { /* fine */ } notice.close(); document.documentElement.classList.remove('await-ok'); if (lenis) lenis.start(); });
    }
  }

  /* ---------- header */
  const hdr = $('[data-hdr]');
  const onScroll = () => hdr.classList.toggle('is-solid', scrollY > 30);
  addEventListener('scroll', onScroll, { passive: true }); onScroll();

  // the big line in the footer
  const word = $('.ftr-word');
  if (word) new IntersectionObserver(([e], o) => { if (e.isIntersecting) { word.classList.add('in'); o.disconnect(); } }, { rootMargin: '0px 0px -8% 0px', threshold: 0.12 }).observe(word);

  document.addEventListener('error', (e) => { if (e.target.tagName === 'IMG') frameFallback(e.target); }, true);
  document.addEventListener('load', (e) => { if (e.target.tagName === 'IMG' && missing(e.target)) frameFallback(e.target); }, true);

  startCursor();

  /* ---------- YouTube players load only when asked */
  document.addEventListener('click', (e) => {
    const p = e.target.closest('.player[data-yt]'); if (!p || p.dataset.on) return;
    p.dataset.on = '1'; p.style.viewTransitionName = 'none';
    p.innerHTML = `<iframe src="https://www.youtube-nocookie.com/embed/${p.dataset.yt}?autoplay=1&rel=0&modestbranding=1&playsinline=1" title="${(p.dataset.title || 'Video').replace(/"/g, '&quot;')}" referrerpolicy="strict-origin-when-cross-origin" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share" allowfullscreen></iframe>`;
  });

  /* ---------- menu + search dialogs */
  const menu = $('[data-menu]'), search = $('[data-search]');
  const openDlg = (d) => { if (!d.open) { d.showModal(); if (lenis) lenis.stop(); } };
  const closeDlg = (d) => { if (d.open) d.close(); };
  [menu, search].forEach((d) => { d.addEventListener('close', () => lenis && lenis.start()); d.addEventListener('click', (e) => { if (e.target === d) closeDlg(d); }); });
  $('[data-menu-open]').addEventListener('click', () => openDlg(menu));
  $('[data-menu-close]').addEventListener('click', () => closeDlg(menu));
  const prev = $('[data-menu-preview] img');
  $$('[data-menu-img]', menu).forEach((a) => a.addEventListener('pointerenter', () => {
    if (prev.dataset.src === a.dataset.menuImg) return; prev.dataset.src = a.dataset.menuImg; prev.classList.add('swap');
    const pre = new Image(); pre.onload = () => { prev.src = pre.src; prev.classList.remove('swap'); }; pre.src = a.dataset.menuImg;
  }));
  const sIn = $('[data-search-input]'), sOut = $('[data-search-results]'), hint = sOut.innerHTML; let sT = 0, sN = 0;
  const thumbUrl = (u) => rs(u, 320);
  // search runs in the browser, over the site's own content (src/data/content.ts)
  const runSearch = () => {
    const q = sIn.value.trim(); if (q.length < 2) { sOut.innerHTML = hint; return; }
    const found = db.search(q), r = {
      animals: found.animals.map((a) => ({ t: a.name, s: a.sci, u: '/animals/' + a.slug, i: db.animalImage(a) })),
      episodes: found.episodes.map((e) => ({ t: e.title, s: `${e.season} · Episode ${e.ep}`, u: epUrl(e), i: `https://i.ytimg.com/vi/${e.yt}/mqdefault.jpg` })),
      posts: found.posts.map((x) => ({ t: x.title, s: x.type, u: postUrl(x), i: db.cardImage(x) })),
    };
    const group = (label, list) => (list.length ? `<p class="search-group">${label}</p>` + list.map((x) => `<a class="search-item" href="${x.u}">${x.i ? `<img src="${escH(thumbUrl(x.i))}" alt="" loading="lazy">` : ''}<span><b>${escH(x.t)}</b><small>${escH(x.s)}</small></span></a>`).join('') : '');
    sOut.innerHTML = group('Animals', r.animals) + group('Classic episodes', r.episodes) + group('Stories', r.posts) || `<p class="search-hint">Nothing found for “${escH(q)}”.</p>`;
  };
  sIn.addEventListener('input', () => { clearTimeout(sT); sT = setTimeout(runSearch, 140); });
  sOut.addEventListener('click', (e) => { const b = e.target.closest('[data-q]'); if (b) { sIn.value = b.dataset.q; runSearch(); sIn.focus(); } });
  const openSearch = () => { openDlg(search); setTimeout(() => sIn.focus(), 60); };
  $('[data-search-open]').addEventListener('click', openSearch);
  $('[data-search-close]').addEventListener('click', () => closeDlg(search));
  addEventListener('keydown', (e) => {
    const typing = /^(INPUT|TEXTAREA|SELECT)$/.test(document.activeElement.tagName) || document.activeElement.isContentEditable;
    if ((e.key === '/' && !typing) || ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k')) { e.preventDefault(); openSearch(); }
  });

  /* ---------- paw prints walk across the newsletter band */
  const paws = $('[data-paws]');
  if (paws && !reduce) {
    const svg = '<svg class="paw" viewBox="0 0 64 64" fill="currentColor"><ellipse cx="14" cy="26" rx="6" ry="8.5" transform="rotate(-18 14 26)"/><ellipse cx="26.5" cy="15" rx="6" ry="9"/><ellipse cx="40" cy="15.5" rx="6" ry="9" transform="rotate(8 40 15.5)"/><ellipse cx="51" cy="27.5" rx="5.6" ry="8" transform="rotate(22 51 27.5)"/><path d="M32.5 30c-9 0-17 8.500-17 17 0 6 4.600 9 9.500 8.200 3.200-.5 5-1.600 7.500-1.600s4.300 1.100 7.500 1.600c4.900.8 9.500-2.200 9.500-8.200 0-8.500-8-17-17-17Z"/></svg>';
    const n = wide() ? 11 : 7; let html = '';
    for (let i = 0; i < n; i++) { const p = i / (n - 1), x = 4 + p * 90, y = 74 - p * 58 + Math.sin(p * 6) * 6 + (i % 2 ? 9 : -9); html += svg.replace('class="paw"', `class="paw" style="left:${x.toFixed(1)}%;top:${y.toFixed(1)}%;rotate:${(58 + Math.cos(p * 6) * 14).toFixed(0)}deg"`); }
    paws.insertAdjacentHTML('afterbegin', html);
    new IntersectionObserver(([e], o) => { if (!e.isIntersecting) return; o.disconnect(); $$('.paw', paws).forEach((p, i) => setTimeout(() => p.classList.add('in'), 250 + i * 190)); }, { threshold: 0.35 }).observe(paws);
  }

  /* ---------- demo forms */
  const news = $('[data-news]');
  if (news) news.addEventListener('submit', (e) => { e.preventDefault(); const ok = news.email.checkValidity(); $('[data-news-msg]', news).textContent = ok ? 'You’re all set! Thanks for signing up.' : 'Please enter a valid email address.'; if (ok) news.reset(); });

  /* ---------- page transitions: the clicked card's picture grows into the next page's hero */
  let clicked = null;
  document.addEventListener('click', (e) => { clicked = e.target.closest('a.card'); }, true);
  hooks.before = (path) => {
    const match = (a) => a && linkPath(a) === path && $('[data-vt]', a);
    const a = match(clicked) ? clicked : $$('main a.card').find(match); if (!a) return;
    $$('.vt-hero').forEach((h) => { h.style.viewTransitionName = 'none'; });
    $('[data-vt]', a).style.viewTransitionName = 'hero-media';
  };
  addEventListener('load', () => ScrollTrigger.refresh());

  startLinks();
}

/** For every page: the small things above that depend on what the page contains. */
export function pageChrome(from) {
  $$('.tv-list, .upnext ol').forEach((el) => el.setAttribute('data-lenis-prevent', ''));
  $$('img[src*="i.ytimg.com"]').forEach((im) => { if (missing(im)) frameFallback(im); });
  $$('.prose .yt[data-yt]').forEach((el) => { el.className = 'player'; el.innerHTML = `<img src="https://i.ytimg.com/vi/${el.dataset.yt}/hqdefault.jpg" alt="" loading="lazy"><button class="player-btn" type="button" aria-label="Play video"><svg viewBox="0 0 24 24" fill="currentColor"><path d="M8 5.1v13.8a1 1 0 0 0 1.5.86l11.4-6.9a1 1 0 0 0 0-1.72L9.5 4.24A1 1 0 0 0 8 5.1Z"/></svg></button>`; });
  // coming back to a list from one of its stories: the story's picture shrinks back into its card
  const a = from && $$('main a.card').find((x) => linkPath(x) === from && $('[data-vt]', x));
  if (a) {
    const heroes = $$('main .vt-hero'), m = $('[data-vt]', a);
    heroes.forEach((h) => { h.style.viewTransitionName = 'none'; }); m.style.viewTransitionName = 'hero-media';
    setTimeout(() => { m.style.viewTransitionName = ''; heroes.forEach((h) => { h.style.viewTransitionName = ''; }); }, 1000);
  }
}
