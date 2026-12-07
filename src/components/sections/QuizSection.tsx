import { Icon } from '../ui/Icon';
import { TrackSvg, trackSvgHtml } from '../ui/TrackSvg';
import { Kicker, TornEdge, JsonData } from '../ui/bits';
import { rs } from '../../lib/images';
import type { Quiz } from '../../data/content';

/** The quiz: title and paw-print progress on the left, one card at a time on the right.
    This is only the start card; the questions live in the JSON block at the end and src/motion/features/quiz.ts
    plays them (it swaps the cards, checks answers, counts the score, shows the result).
    Quizzes are written in src/data/quizzes.json. `heading` is h2 inside a page and h1 on the quiz's own page;
    `torn` names the color of the section that follows. */
export function QuizSection({ quiz: q, heading: H = 'h2', torn = 'torn-paper' }: { quiz?: Quiz; heading?: 'h1' | 'h2'; torn?: string }) {
  if (!q || !q.questions.length) return null;
  const n = q.questions.length;
  const pic = (src?: string) => (src ? rs(src, 800) : '');   // the motion code uses these addresses as they are
  const data = { n, results: q.results, q: q.questions.map((x) => ({ t: x.text, a: x.answers, c: x.correct, e: x.explain, i: pic(x.image), r: pic(x.reveal) })) };
  return (
    <section className="sec quiz" id="quiz" data-quiz="" aria-label={`Quiz: ${q.title}`}>
      <div className="wrap quiz-in">
        <div className="quiz-side">
          <Kicker>The Wild Kingdom quiz</Kicker>
          <H className="h-xl" data-split="">{q.title}</H>
          {q.intro ? <p className="quiz-intro" data-reveal="">{q.intro}</p> : null}
          <ol className="quiz-steps" aria-hidden="true">{q.questions.map((_, i) => <li key={i}><TrackSvg type="paw" /></li>)}</ol>
          <p className="quiz-score"><b data-quiz-score="">0</b> of {n} correct</p>
          <p className="sr" aria-live="polite" data-quiz-live=""></p>
        </div>
        <div className="quiz-stage" data-quiz-stage="">
          <article className="qcard qcard-start">
            <p className="qcard-top"><span>{n} questions</span><span>About a minute</span></p>
            <div className="qcard-img is-track"><TrackSvg type="paw" cls="qstart-paw" /><TrackSvg type="paw" cls="qstart-paw" /><TrackSvg type="paw" cls="qstart-paw" /></div>
            <h3>Ready to test your wildlife instincts?</h3>
            <button className="btn btn-dark" type="button" data-quiz-start=""><span>Start the quiz</span><Icon name="arrow" /></button>
          </article>
        </div>
      </div>
      {/* the paw that bursts out of a right answer */}
      <template data-quiz-paw="" dangerouslySetInnerHTML={{ __html: trackSvgHtml('paw') }} />
      <JsonData value={data} data-quiz-data="" />
      <TornEdge cls={torn} />
    </section>
  );
}
