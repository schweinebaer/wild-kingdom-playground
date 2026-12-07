import { Icon } from '../../ui/Icon';
import { Img } from '../../ui/Img';
import { Kicker, TornEdge, Rail, JsonData } from '../../ui/bits';
import { PostCard } from '../../cards/cards';
import * as db from '../../../data/content';

/** Where the hosts stand in the beach picture (x, y, r = share of the picture's width / height; t and s = the two lines of the label). */
const BEACH_SPOTS = [
  { x: 0.458, y: 0.375, r: 0.065, t: 'Peter Gros', s: 'With Wild Kingdom since 1985', href: '/meet-our-hosts#peter-gros' },
  { x: 0.72, y: 0.565, r: 0.06, t: 'Dr. Rae Wynn-Grant', s: 'Wildlife ecologist', href: '/meet-our-hosts#dr-rae-wynn-grant' },
];

/** "Protecting the Wild": the current series. The picture is a camera viewfinder: a running timecode and an autofocus
    frame that finds the two hosts (src/motion/features/viewfinder.ts reads the spots from the JSON block).
    Below it, a rail with the latest episode clips (src/motion/features/rails.ts). */
export function SeriesSplit() {
  const clips = db.seriesClips().slice(0, 12);
  return (
    <section className="sec sec-paper ptw">
      <div className="wrap split">
        <div className="split-media vf-frame" data-reveal="clip" data-vf="">
          <Img src="/cdn/v3/images/new-series/peter-rae-beach.jpg" alt="Peter Gros and Dr. Rae Wynn-Grant on a beach" sizes="(min-width: 900px) 50vw, 100vw" data-vf-img="" />
          <span className="vf-ui" aria-hidden="true"><i className="vf-c vf-tl"></i><i className="vf-c vf-tr"></i><i className="vf-c vf-bl"></i><i className="vf-c vf-br"></i><span className="vf-rec"><b></b>Rec</span><span className="vf-tc" data-vf-tc="">00:00:00:00</span></span>
          <a className="vf-focus" data-vf-focus="" href="/protecting-the-wild" tabIndex={-1} aria-hidden="true"><i></i><span data-vf-label="">AF</span></a>
          <JsonData value={BEACH_SPOTS} data-vf-spots="" />
          <div className="split-badge" data-parallax="-12"><b>S4</b><span>Now airing<br />on NBC</span></div>
        </div>
        <div className="split-copy">
          <Kicker>Now airing · Protecting the Wild</Kicker>
          <h2 className="h-xl" data-split="">The animal kingdom is full of <em>stories of hope</em></h2>
          <p data-reveal="">Since 2023, co-hosts Peter Gros and Dr. Rae Wynn-Grant have traveled the globe to show how wildlife is being protected for the future. Every episode is a hopeful, front-row look at wildlife conservation.</p>
          <div className="btn-row" data-reveal=""><a className="btn btn-dark" href="/protecting-the-wild" data-magnetic=""><span>Discover the series</span><Icon name="arrow" /></a><a className="link-arrow" href="https://www.nbc.com/mutual-of-omahas-wild-kingdom-protecting-the-wild" target="_blank" rel="noopener">Watch on NBC.com<Icon name="arrowUpRight" /></a></div>
        </div>
      </div>
      {clips.length ? (
        <>
          <div className="wrap sub-head"><h3 className="h-md">Latest episode clips</h3><a className="link-arrow" href="/explore?type=video">All videos<Icon name="arrow" /></a></div>
          <Rail label="Latest episode clips">{clips.map((p) => <PostCard key={p.slug} p={p} />)}</Rail>
        </>
      ) : null}
      <TornEdge cls="torn-night" />
    </section>
  );
}
