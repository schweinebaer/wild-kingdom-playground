import { useParams } from 'react-router';
import { PageMeta } from '../app/PageMeta';
import { QuizSection } from '../components/sections/QuizSection';
import { Icon } from '../components/ui/Icon';
import { Img } from '../components/ui/Img';
import { Rail, SecHead } from '../components/ui/bits';
import * as db from '../data/content';
import NotFound from './NotFound';

/** A quiz on its own page (/quiz/<slug>; /quiz alone shows the featured one), with a rail of animals to read up on below. */
export default function Quiz() {
  const { slug } = useParams();
  const q = slug ? db.quiz(slug) : db.featuredQuiz();
  if (!q) return <NotFound />;
  const others = db.allQuizzes().filter((x) => x !== q && (x as any).published !== false);
  const animals = db.allAnimals().slice().sort((a, b) => db.related(b.slug).posts.length - db.related(a.slug).posts.length).slice(0, 10);
  return (
    <>
      <PageMeta title={`${q.title} | Wild Kingdom Quiz`} cls="page-dark" />
      <div className="quiz-page"><QuizSection quiz={q} heading="h1" /></div>
      <section className="sec sec-paper">
        <SecHead k="Keep exploring" title={<>Brush up before the <em>rematch</em></>} link={['/animals', 'The Animal Hub']} />
        <Rail label="Animals">
          {animals.map((a) => (
            <a key={a.slug} className="card card-animal" href={`/animals/${a.slug}`} data-cursor="Meet">
              <div className="card-media" data-vt=""><Img src={a.image} alt={a.name} widths={[320, 640]} sizes="(min-width: 900px) 280px, 60vw" /></div>
              <div className="card-body"><h3>{a.name}</h3><p className="meta"><i>{a.sci}</i></p></div>
            </a>
          ))}
        </Rail>
        {others.length ? (
          <>
            <div className="wrap sub-head"><h3 className="h-md">More quizzes</h3></div>
            <div className="wrap btn-row">{others.map((x) => <a key={x.slug} className="btn btn-ghost-dark" href={`/quiz/${x.slug}`}><span>{x.title}</span><Icon name="arrow" /></a>)}</div>
          </>
        ) : null}
      </section>
    </>
  );
}
