import { Icon } from '../../ui/Icon';
import { Img } from '../../ui/Img';
import { Kicker, TornEdge } from '../../ui/bits';
import { clip } from '../../../lib/format';
import { postUrl } from '../../../data/site';
import * as db from '../../../data/content';

/** The newest podcast episodes shown on the home page. */
export const latestPodcasts = () => db.posts().filter((p) => p.type === 'podcast').slice(0, 3);

/** The podcast "Back From the Brink": cover art on the left, the three newest episodes on the right (orange section). */
export function PodcastTeaser() {
  const pods = latestPodcasts();
  if (!pods.length) return null;
  return (
    <section className="sec pod">
      <div className="wrap pod-in">
        <div className="pod-art" data-reveal="clip"><Img src="/cdn/v3/images/podcast/podcast_promo.jpg" alt="Back From the Brink, a Wild Kingdom podcast" sizes="(min-width: 900px) 40vw, 92vw" /></div>
        <div className="pod-copy">
          <Kicker>The podcast</Kicker>
          <h2 className="h-xl" data-split="">Back From the <em>Brink</em></h2>
          <p data-reveal="">What does it take to save a species on the edge? Dr. Rae Wynn-Grant meets the experts behind the most remarkable comebacks in the natural world.</p>
          <ol className="pod-list">
            {pods.map((p) => <li key={p.slug}><a href={postUrl(p)} data-cursor="Listen"><span className="pod-play"><Icon name="play" /></span><span><b>{p.title}</b><small>{clip(p.summary || p.description, 90)}</small></span></a></li>)}
          </ol>
          <a className="link-arrow" href="/the-podcast">All episodes<Icon name="arrow" /></a>
        </div>
      </div>
      <TornEdge cls="torn-paper" />
    </section>
  );
}
