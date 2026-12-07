import { PageMeta } from '../app/PageMeta';
import { Icon } from '../components/ui/Icon';
import { Img } from '../components/ui/Img';
import { Kicker, TornEdge, SecHead } from '../components/ui/bits';
import { PostCard } from '../components/cards/cards';
import * as db from '../data/content';
import { postUrl } from '../data/site';

/** The podcast page: an orange hero with the show's artwork (it drifts a little while scrolling: data-parallax,
    src/motion/features/scroll-effects.ts), then every episode as a card. Episodes are the posts of type "podcast" in src/data/posts.json. */
export default function Podcast() {
  const eps = db.posts('podcast');
  return (
    <>
      <PageMeta title="Back From the Brink: The Wild Kingdom Wildlife Conservation Podcast" />
      <section className="phero phero-pod">
        <div className="wrap pod-hero">
          <div className="pod-hero-copy"><Kicker>The Wild Kingdom podcast</Kicker><h1 className="mega mega-sm" data-split="">Back From<br />the Brink</h1>
            <p className="hero-lede">What does it take to save a species on the edge? Host Dr. Rae Wynn-Grant dives deep into the lives of endangered species and rare wild animals with the experts who fought to save them.</p>
            <div className="hero-cta">{eps[0] ? <a className="btn btn-dark" href={postUrl(eps[0])}><span>Latest episode</span><Icon name="arrow" /></a> : null}<a className="btn btn-ghost-dark" href="https://podcasts.apple.com/us/podcast/id1754202738" target="_blank" rel="noopener"><span>Apple Podcasts</span><Icon name="arrowUpRight" /></a><a className="btn btn-ghost-dark" href="https://www.youtube.com/wildkingdom" target="_blank" rel="noopener"><span>YouTube</span><Icon name="arrowUpRight" /></a></div>
          </div>
          <div className="pod-hero-art" data-parallax="8"><Img src="/cdn/v3/images/podcast/podcast_promo.jpg" alt="Back From the Brink podcast artwork" sizes="(min-width: 900px) 42vw, 92vw" eager /></div>
        </div>
        <TornEdge cls="torn-paper" />
      </section>
      <section className="sec sec-paper">
        <SecHead k="All episodes" title={<>{eps.length} stories of <em>survival</em></>} />
        <div className="wrap post-grid">{eps.map((p) => <PostCard key={p.slug} p={p} />)}</div>
      </section>
    </>
  );
}
