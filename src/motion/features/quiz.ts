// @ts-nocheck: carried over from the earlier demo's site.js as it was; only the wiring to the app is new.
/* Quiz ([data-quiz]): one card at a time, paw-print progress, instant feedback, a result at the end. Questions come from a JSON block next to it. */
import { $$, $, reduce, nextFrame, wait, tplHtml, escH } from '../core';

export function initQuiz() {
  /* ---------- quiz: one card at a time, paw-print progress, instant feedback */
  $$('[data-quiz]').forEach((root) => {
    const data = JSON.parse($('[data-quiz-data]', root).textContent), stage = $('[data-quiz-stage]', root), steps = $$('.quiz-steps li', root);
    const scoreEl = $('[data-quiz-score]', root), live = $('[data-quiz-live]', root), paw = tplHtml($('[data-quiz-paw]', root));
    const node = (html) => { const t = document.createElement('template'); t.innerHTML = html.trim(); return t.content.firstElementChild; };
    const arrow = '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6"/></svg>';
    const picture = (src, cls = 'qcard-img') => (src ? `<div class="${cls}${/\.svg$/i.test(src) ? ' is-track' : ''}"><img src="${escH(src)}" alt="" decoding="async"></div>` : '');
    let i = 0, score = 0, done = false;
    const swap = (card, focusSel) => {
      const old = $('.qcard', stage), hadFocus = stage.contains(document.activeElement); // keep keyboard users inside the quiz
      const put = () => { stage.replaceChildren(card); if (!reduce) card.classList.add('enter'); const f = focusSel && $(focusSel, card); if (f && hadFocus) f.focus({ preventScroll: true }); };
      if (old && !reduce) { old.classList.add('leave'); old.addEventListener('animationend', put, { once: true }); } else put();
    };
    const burst = (card, n) => {
      if (reduce || !paw) return; const b = node('<div class="qburst" aria-hidden="true"></div>');
      for (let k = 0; k < n; k++) { const a = (k / n) * Math.PI * 2 + Math.random() * 0.5, d = 110 + Math.random() * 150; b.append(node(`<span style="--dx:${(Math.cos(a) * d).toFixed(0)}px;--dy:${(Math.sin(a) * d).toFixed(0)}px;--r:${(Math.random() * 240 - 120).toFixed(0)}deg">${paw}</span>`)); }
      card.append(b); wait(() => b.remove(), 1300);
    };
    const ask = () => {
      const q = data.q[i]; done = false;
      steps.forEach((s, n) => s.classList.toggle('is-on', n === i));
      swap(node(`<article class="qcard" data-q>
        <p class="qcard-top"><span><b>${String(i + 1).padStart(2, '0')}</b>of ${String(data.n).padStart(2, '0')}</span><span>Pick one</span></p>
        ${picture(q.i)}
        <h3>${escH(q.t)}</h3>
        <div class="qcard-answers">${q.a.map((a, n) => `<button class="qa" type="button" data-a="${n}"><i>${'ABCD'[n]}</i><span>${escH(a)}</span></button>`).join('')}</div>
        <div class="qcard-reveal"><div><div class="qreveal${q.r ? ' has-img' : ''}">${picture(q.r, 'qreveal-img')}<div><p class="qverdict"></p><p class="qexplain">${escH(q.e || '')}</p><button class="btn btn-dark" type="button" data-next><span>${i + 1 < data.n ? 'Next question' : 'See your result'}</span>${arrow}</button></div></div></div></div>
        <span class="qstamp" aria-hidden="true"></span>
      </article>`), '.qa');
    };
    const answer = (n) => {
      const q = data.q[i], card = $('.qcard', stage); if (done || !card || !q.a[n]) return; done = true;
      const right = n === q.c, btns = $$('.qa', card); card.classList.add('is-done');
      btns.forEach((b, k) => { b.disabled = true; b.classList.toggle('is-right', k === q.c); b.classList.toggle('is-wrong', k === n && !right); b.classList.toggle('is-dim', k !== q.c && k !== n); });
      if (right) { score++; scoreEl.textContent = score; burst(card, 9); }
      steps[i].classList.remove('is-on'); steps[i].classList.add(right ? 'is-right' : 'is-wrong');
      const v = $('.qverdict', card); v.textContent = right ? 'Correct!' : `Not quite. It is “${q.a[q.c]}”.`; v.classList.add(right ? 'right' : 'wrong');
      const st = $('.qstamp', card); st.textContent = right ? 'Correct' : 'Nope'; st.classList.add(right ? 'right' : 'wrong'); nextFrame(() => st.classList.add('show'));
      $('.qcard-reveal', card).classList.add('open'); live.textContent = `${v.textContent} ${q.e || ''}`;
      wait(() => $('[data-next]', card).focus({ preventScroll: true }), 80);
    };
    const finish = () => {
      const ratio = score / data.n, tier = ratio >= 0.85 ? ['Wild Kingdom expert', data.results.high] : ratio >= 0.5 ? ['Trail tracker', data.results.mid] : ['Curious cub', data.results.low];
      steps.forEach((s) => s.classList.remove('is-on'));
      const card = node(`<article class="qcard qresult">
        <p class="qcard-top"><span>Your result</span></p>
        <p class="qresult-score"><span data-n>0</span><small>/ ${data.n}</small></p>
        <h3>${escH(tier[0])}</h3><p>${escH(tier[1])}</p>
        <div class="btn-row"><button class="btn btn-dark" type="button" data-again><span>Play again</span></button><a class="btn btn-ghost-dark" href="/animals"><span>Meet the animals</span>${arrow}</a></div>
      </article>`);
      swap(card, '[data-again]'); live.textContent = `You scored ${score} of ${data.n}. ${tier[0]}.`;
      wait(() => { const el = $('[data-n]', card); let v = 0; const t = setInterval(() => { v = Math.min(score, v + 1); el.textContent = v; if (v >= score) clearInterval(t); }, 140); if (ratio >= 0.5) burst(card, ratio >= 0.85 ? 22 : 12); }, reduce ? 0 : 650);
    };
    root.addEventListener('click', async (e) => {
      const t = e.target.closest('button'); if (!t) return;
      if (t.matches('[data-quiz-start]') || t.matches('[data-again]')) { i = 0; score = 0; scoreEl.textContent = '0'; steps.forEach((s) => { s.className = ''; }); ask(); }
      else if (t.matches('.qa')) answer(+t.dataset.a);
      else if (t.matches('[data-next]')) { i++; if (i < data.n) ask(); else finish(); }
    });
    root.addEventListener('keydown', (e) => { const k = '1234abcd'.indexOf(e.key.toLowerCase()); if (k >= 0 && !done && $('[data-q]', stage) && !e.metaKey && !e.ctrlKey) answer(k % 4); });
  });
}
