import { TornEdge, SecHead } from '../../ui/bits';
import { PostCard } from '../../cards/cards';
import * as db from '../../../data/content';

/** "Fresh from the field": the five newest stories and videos, the first one large.
    `torn` adds a torn edge in the color of the section that follows (leave it out for none). */
export function Stories({ torn }: { torn?: string }) {
  const stories = db.posts().filter((p) => p.type !== 'podcast').slice(0, 5);
  return (
    <section className="sec sec-paper stories">
      <SecHead k="Explore" title={<>Fresh from the <em>field</em></>} link={['/explore', 'All stories']} />
      <div className="wrap story-grid">
        {stories.map((p, i) => <PostCard key={p.type + p.slug} p={p} cls={i === 0 ? 'card-lead' : ''} sizes={i === 0 ? '(min-width: 900px) 55vw, 92vw' : '(min-width: 900px) 22vw, 45vw'} />)}
      </div>
      {torn ? <TornEdge cls={torn} /> : null}
    </section>
  );
}
