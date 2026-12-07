import { Icon } from '../../ui/Icon';
import { Img } from '../../ui/Img';
import { Kicker, TornEdge } from '../../ui/bits';
import { StatusPill } from '../../cards/cards';
import * as db from '../../../data/content';

/** The Animal Hub teaser: six animal names in very large type over a full-bleed picture. The picture follows the
    name under the pointer, or the one in the middle of the screen on touch (src/motion/features/fauna.ts).
    Shown are the six animals with the most stories and episodes. `torn` names the color of the section that follows. */
export function Fauna({ torn = 'torn-paper' }: { torn?: string }) {
  const fauna = db.allAnimals().map((a) => ({ a, n: db.related(a.slug).posts.length + db.related(a.slug).episodes.length, im: db.animalImage(a) }))
    .filter((x) => x.im).sort((x, y) => y.n - x.n).slice(0, 6);
  if (!fauna.length) return null;
  return (
    <section className="sec fauna" data-fauna="">
      <div className="fauna-bg" aria-hidden="true">
        {fauna.map((f, i) => <div key={f.a.slug} className={`fauna-img${i === 0 ? ' is-on' : ''}`} data-fauna-img=""><Img src={f.im} alt="" widths={[800, 1600]} sizes="100vw" /></div>)}
      </div>
      <div className="wrap fauna-in">
        <Kicker>New · The Animal Hub</Kicker>
        <h2 className="sr">Meet the animals</h2>
        <ul className="fauna-list">
          {fauna.map((f, i) => (
            <li key={f.a.slug}><a href={`/animals/${f.a.slug}`} data-fauna-item={i} className={i === 0 ? 'is-on' : undefined}><span className="fauna-name">{f.a.name}</span><span className="fauna-meta"><i>{f.a.sci}</i><StatusPill a={f.a} /></span></a></li>
          ))}
        </ul>
        <a className="btn btn-primary" href="/animals" data-magnetic=""><span>All {db.allAnimals().length} animals</span><Icon name="arrow" /></a>
      </div>
      <TornEdge cls={torn} />
    </section>
  );
}
