// @ts-nocheck: carried over from the earlier demo's site.js as it was; only the wiring to the app is new.
/* What most pages share: things fade up as they scroll into view ([data-reveal]), headlines rise line by line ([data-split]), numbers count up ([data-count]), accents drift ([data-parallax]), the "back from the brink" bars grow ([data-cb]), the reading bar and the history timeline fill. */
import { $$, $, G, SplitText, reduce, clamp, isIntro, listen, nextFrame, wait, viewObserver, contextAdder } from '../core';

export function initScrollEffects() {
  const io = viewObserver((es) => es.forEach((e) => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } }), { rootMargin: '0px 0px -8% 0px', threshold: 0.12 });
  $$('main [data-reveal], main [data-meter]').forEach((el) => io.observe(el));

  /* ---------- headline line reveals */
  const splits = $$('[data-split]');
  const showSplits = () => splits.forEach((el) => el.classList.add('split-ready'));
  if (G && SplitText && !reduce) {
    const add = contextAdder();   // the fonts may arrive after this function has returned: keep the split text tied to this page
    (document.fonts ? document.fonts.ready : Promise.resolve()).then(() => add(() => {
      splits.forEach((el) => {
        const inHero = !!el.closest('.phero, .post-hero, .vf, .den');
        SplitText.create(el, { type: 'lines', mask: 'lines', linesClass: 'split-line', autoSplit: true,
          onSplit: (self) => { el.classList.add('split-ready'); return G.from(self.lines, { yPercent: 112, duration: 1.15, ease: 'expo.out', stagger: 0.09, delay: inHero ? (isIntro() ? 0.9 : 0.15) : 0, scrollTrigger: inHero ? undefined : { trigger: el, start: 'top 90%', once: true } }); } });
      });
    })).catch(showSplits);
    wait(showSplits, 2500);
  } else showSplits();

  /* ---------- count-up numbers */
  const cio = viewObserver((es) => es.forEach((e) => {
    if (!e.isIntersecting) return; cio.unobserve(e.target);
    const el = e.target, n = +el.dataset.count; if (reduce || !n) return;
    const t0 = performance.now() + (isIntro() ? 900 : 200);
    const tick = (t) => { const p = clamp((t - t0) / 1500, 0, 1); el.textContent = Math.round(n * (1 - Math.pow(1 - p, 4))); if (p < 1) nextFrame(tick); };
    el.textContent = '0'; nextFrame(tick);
  }), { threshold: 0.4 });
  $$('[data-count]').forEach((el) => cio.observe(el));

  /* ---------- parallax accents + inner hero drift */
  if (G && !reduce) {
    $$('[data-parallax]').forEach((el) => G.to(el, { yPercent: +el.dataset.parallax, ease: 'none', scrollTrigger: { trigger: el, start: 'top bottom', end: 'bottom top', scrub: true } }));
    $$('.phero-media, .post-hero-media').forEach((el) => G.to(el, { yPercent: 16, ease: 'none', scrollTrigger: { trigger: el.parentElement, start: 'top top', end: 'bottom top', scrub: true } }));
  }

  /* ---------- back from the brink: bars grow and numbers climb from the low point to today */
  const fmt = (v) => Math.round(v).toLocaleString('en-US');
  const cbo = viewObserver((es) => es.forEach((e) => {
    if (!e.isIntersecting) return; cbo.unobserve(e.target); e.target.classList.add('in');
    const b = $('b[data-to]', e.target); if (!b || reduce) return;
    const from = +b.dataset.from, to = +b.dataset.to, t0 = performance.now() + 250;
    const tick = (t) => { const p = clamp((t - t0) / 2400, 0, 1), k = p < 0.5 ? 4 * p * p * p : 1 - Math.pow(-2 * p + 2, 3) / 2; b.textContent = p < 1 ? fmt(from + (to - from) * k) : b.dataset.text; if (p < 1) nextFrame(tick); };
    b.textContent = fmt(from); nextFrame(tick);
  }), { threshold: 0.5 });
  $$('[data-cb]').forEach((el) => cbo.observe(el));

  /* ---------- scroll progress: article bar (fallback) and history timeline */
  const progress = $('.progress');
  if (progress && !CSS.supports('animation-timeline: scroll()')) listen(window, 'scroll', () => progress.style.setProperty('--p', scrollY / Math.max(1, document.documentElement.scrollHeight - innerHeight)), { passive: true });
  const tl = $('[data-tl]');
  if (tl) { const fill = $('[data-tl-fill]', tl), w = $('.tl-wrap', tl); const f = () => { const r = w.getBoundingClientRect(); fill.style.setProperty('--p', clamp((innerHeight * 0.6 - r.top) / r.height, 0, 1)); }; listen(window, 'scroll', f, { passive: true }); f(); }
}
