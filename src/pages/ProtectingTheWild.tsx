import { PageMeta } from '../app/PageMeta';
import { Icon } from '../components/ui/Icon';
import { Img } from '../components/ui/Img';
import { Kicker, TornEdge, Rail, SecHead, JsonData, Rich } from '../components/ui/bits';
import { PostCard } from '../components/cards/cards';
import { rs } from '../lib/images';
import { epFacts, ytFrame } from '../lib/youtube';
import * as db from '../data/content';
import type { Episode, Section } from '../data/content';
import { postUrl } from '../data/site';
import { JOURNEYS, SEASON4 } from '../data/journeys';

const NBC = 'https://www.nbc.com/mutual-of-omahas-wild-kingdom-protecting-the-wild';
const YT = 'https://www.youtube.com/@wildkingdom/videos';
const ART = '/cdn/v3/images/heroes/slide-1-desktop-ptw.jpg', ART_SMALL = '/cdn/v3/images/heroes/slide-1-mobile-ptw.jpg';
const BEACH = '/cdn/v3/images/new-series/peter-rae-beach.jpg';

// What the camera can lock focus on in the key art: x, y and r are shares of the picture's width and height,
// t and s are the two lines of the label, href (optional) is where a click on the focus frame leads.
const KEY_ART = [
  { x: 0.706, y: 0.2, r: 0.03, t: 'Peter Gros', s: '40+ years in the field', href: '/meet-our-hosts#peter-gros' },
  { x: 0.785, y: 0.305, r: 0.03, t: 'Dr. Rae Wynn-Grant', s: 'Wildlife ecologist', href: '/meet-our-hosts#dr-rae-wynn-grant' },
  { x: 0.612, y: 0.4, r: 0.042, t: 'Grizzly bear', s: 'In Season 4', href: '/animals/grizzly-bear' },
  { x: 0.622, y: 0.555, r: 0.034, t: 'Tapir', s: 'In Season 4', href: '/animals/bairds-tapir' },
  { x: 0.876, y: 0.68, r: 0.042, t: 'Jaguar', s: 'In Season 4', href: '/animals/jaguar' },
  { x: 0.885, y: 0.3, r: 0.034, t: 'Cassowary', s: 'Rainforest bird', href: '' },
  { x: 0.56, y: 0.76, r: 0.055, t: 'Giant tortoise', s: 'Can live past 100', href: '' },
];

type Chapter = { k: string; title: string; text: string; href: string; cta: string; images: string[]; animals: string[]; stops: any[][] };

/** The hero: the key art seen through a camera viewfinder. A timecode runs, and the autofocus frame locks on to the hosts
    and animals listed in KEY_ART (src/motion/features/viewfinder.ts reads data-vf and the JSON in data-vf-spots). */
function Viewfinder() {
  return (
    <section className="vf" data-vf="">
      <div className="vf-media" data-vf-media="">
        <picture><source media="(max-width: 700px)" srcSet={rs(ART_SMALL, 1200)} /><Img cls="vf-img" data-vf-img="" src={ART} widths={[1200, 2000]} sizes="100vw" alt="Peter Gros and Dr. Rae Wynn-Grant in a rainforest with a grizzly bear, a tapir, a giant tortoise, a cassowary and a jaguar" eager /></picture>
        <div className="vf-blur" aria-hidden="true"></div>
      </div>
      <div className="vf-shade" aria-hidden="true"></div>
      <div className="vf-ui" aria-hidden="true">
        <i className="vf-c vf-tl"></i><i className="vf-c vf-tr"></i><i className="vf-c vf-bl"></i><i className="vf-c vf-br"></i>
        <span className="vf-rec"><b></b>Rec</span><span className="vf-tc" data-vf-tc="">00:00:00:00</span>
        <span className="vf-info">Season 4 · Weekends on NBC</span><span className="vf-batt"><i></i></span>
        <span className="vf-cross"></span>
      </div>
      <a className="vf-focus" data-vf-focus="" href="#journeys" tabIndex={-1} aria-hidden="true"><i></i><span data-vf-label="">AF</span></a>
      <div className="wrap vf-copy">
        <Kicker>Now airing · Weekends on NBC</Kicker>
        <h1 className="mega mega-sm" data-split="">Protecting<br />the Wild</h1>
        <p className="hero-lede">The animal kingdom is full of stories of hope. Since 2023, co-hosts Peter Gros and Dr. Rae Wynn-Grant have traveled the globe to show how wildlife is being protected for the future.</p>
        <div className="hero-cta"><a className="btn btn-primary" href={NBC} target="_blank" rel="noopener" data-magnetic=""><span>Watch on NBC.com</span><Icon name="arrowUpRight" /></a><a className="btn btn-ghost" href="#journeys"><span>Follow their journeys</span><Icon name="chevronDown" /></a></div>
      </div>
      <p className="vf-hint" aria-hidden="true">Move the camera to focus</p>
      <JsonData value={KEY_ART} data-vf-spots="" />
      <TornEdge cls="torn-night" />
    </section>
  );
}

/** A small TV with a real frame of a classic episode, as a link. Black and white before 1968. */
function MiniTv({ e, label, title, href }: { e: Episode; label: string; title: string; href: string }) {
  const f = ytFrame(e.yt, e.ytHd, true);
  return (
    <a className={`mini-tv${(epFacts(e.yt).year || 1986) < 1968 ? ' is-bw' : ''}`} href={href} data-cursor="Watch"><span className="mini-tv-screen"><img className="" src={f.src} alt="" loading="lazy" decoding="async" style={{ '--s': f.scale } as any} /></span><span className="mini-tv-txt"><small>{label}</small><b>{title}</b></span></a>
  );
}

// a host's text from the page sections, without the "read more" link paragraph at its end
const hostText = (secs: Section[], name: string) => { const s = secs.find((x) => x.heading === name); return s ? s.html.replace(/<p>\s*<a [^>]*>[^<]*<\/a>\s*<\/p>/g, '').trim() : ''; };

/** The two hosts: one photo cut in two halves that slide together while scrolling (data-duo, data-duo-half: src/motion/features/duo.ts),
    a turning seal in the middle, and a short text about each of them below. */
function Hosts({ secs }: { secs: Section[] }) {
  const peterEp = db.episodes().find((e) => e.season === '’80s Classics' && (e.keywords || []).some((k) => k.replace(/\s+/g, '') === 'PeterGros') && !epFacts(e.yt).off);
  const firstEp = db.episodes()[0];
  const sizes = '(min-width: 1320px) 1240px, 94vw';
  return (
    <section className="sec sec-night duo2" data-duo="">
      <div className="wrap duo2-head"><Kicker>Your co-hosts</Kicker><h2 className="h-xl" data-split="">Two hosts. <em>One mission.</em></h2></div>
      <div className="duo2-photo" data-duo-photo="">
        <div className="duo2-half duo2-l" data-duo-half="-1"><Img src={BEACH} alt="Peter Gros" widths={[800, 1200, 1600]} sizes={sizes} /><span className="duo2-name">Peter Gros</span></div>
        <div className="duo2-half duo2-r" data-duo-half="1"><Img src={BEACH} alt="Dr. Rae Wynn-Grant" widths={[800, 1200, 1600]} sizes={sizes} /><span className="duo2-name">Dr. Rae Wynn-Grant</span></div>
        <span className="duo2-seal" aria-hidden="true"><svg viewBox="0 0 120 120" dangerouslySetInnerHTML={{ __html: '<defs><path id="seal" d="M60 60m-46 0a46 46 0 1 1 92 0a46 46 0 1 1-92 0"/></defs><text><textPath href="#seal" textLength="286" lengthAdjust="spacing">Protecting the Wild · Since 2023 ·</textPath></text>' }} /><Icon name="paw" /></span>
      </div>
      <div className="wrap duo2-bios">
        <article className="duo2-bio" data-reveal="">
          <p className="duo2-years">1985 to now</p>
          <h3 className="h-lg"><a href="/meet-our-hosts#peter-gros">Peter Gros</a></h3>
          <Rich html={hostText(secs, 'Peter Gros')} />
          {peterEp ? <MiniTv e={peterEp} label="Peter on the classic series" title={peterEp.title} href={`/classic-episodes/${peterEp.slug}`} /> : null}
        </article>
        <article className="duo2-bio" data-reveal="" style={{ '--d': '120ms' } as any}>
          <p className="duo2-years">2023 to now</p>
          <h3 className="h-lg"><a href="/meet-our-hosts#dr-rae-wynn-grant">Dr. Rae Wynn-Grant</a></h3>
          <Rich html={hostText(secs, 'Dr. Rae Wynn-Grant')} />
          {firstEp ? <MiniTv e={firstEp} label="She grew up watching the classics" title="Full circle" href="/classic-episodes" /> : null}
        </article>
      </div>
    </section>
  );
}

/** The journeys: a dotted globe on one side, a list of chapters on the other. As a chapter scrolls by, the globe flies to its
    stops one after another; the stop buttons fly there directly, and the globe can be dragged (src/motion/features/globe.ts reads
    data-jrny, data-ch, data-stop and the coordinates in data-jrny-data). Chapters and stops come from src/data/journeys.ts. */
function Journeys({ chapters }: { chapters: Chapter[] }) {
  const places = new Set(chapters.flatMap((c) => c.stops.map((s) => s[0])));
  return (
    <section className="sec sec-night jrny" id="journeys" data-jrny="">
      <div className="wrap jrny-head">
        <div><Kicker>Where in the wild</Kicker><h2 className="h-xl" data-split="">Around the world, <em>one rescue at a time</em></h2></div>
        <dl className="stats jrny-stats"><div><dt data-count={places.size}>{places.size}</dt><dd>places on the map</dd></div><div><dt data-count={chapters.length - 1}>{chapters.length - 1}</dt><dd>episodes to follow</dd></div><div><dt>4</dt><dd>seasons since 2023</dd></div></dl>
      </div>
      <div className="jrny-body">
        <div className="jrny-stage">
          <div className="globe" data-globe="">
            <canvas data-globe-cv="" aria-hidden="true"></canvas>
            <div className="globe-pins" data-globe-pins="" aria-hidden="true"></div>
            <p className="globe-now" data-globe-now="" aria-hidden="true"></p>
            <p className="globe-hint" aria-hidden="true">Drag to spin the globe</p>
          </div>
        </div>
        <ol className="jrny-list">
          {chapters.map((c, i) => (
            <li key={i} className={`jch${i ? '' : ' jch-s4'}`} data-ch={i}>
              <article className="jcard">
                <div className={`jcard-media${c.images.length > 1 ? ' is-stack' : ''}`}>{c.images.map((src, n) => <Img key={n} src={src} alt={n ? '' : c.title} widths={[480, 800, 1200]} sizes="(min-width: 1000px) 36vw, 88vw" />)}<span className="jcard-num">{i ? String(i).padStart(2, '0') : 'S4'}</span></div>
                <div className="jcard-body">
                  <p className="jcard-k">{c.k}</p>
                  <h3>{c.title}</h3>
                  <p className="jcard-text">{c.text}</p>
                  <ol className="jcard-stops">{c.stops.map((s, n) => <li key={n}><button type="button" data-stop={n}><b>{s[0]}</b><span>{s[3]}</span></button></li>)}</ol>
                  <div className="jcard-foot"><a className="btn btn-primary" href={c.href}><Icon name="play" /><span>{c.cta}</span></a>{c.animals.map((sl) => db.animal(sl)).filter(Boolean).map((a) => <a key={a!.slug} className="tag tag-animal" href={`/animals/${a!.slug}`}><Icon name="paw" />{a!.name}</a>)}</div>
                </div>
              </article>
            </li>
          ))}
        </ol>
      </div>
      <JsonData value={chapters.map((c) => c.stops.map((s) => [s[0], s[1], s[2]]))} data-jrny-data="" />
      <TornEdge cls="torn-orange" />
    </section>
  );
}

const BAND = ['Jaguars', 'Grizzly bears', 'Koalas', 'Tapirs', 'Spider monkeys', 'Sea otters', 'Orcas'];

/** "Weekends on NBC": the three ways to watch, and a band of animal names that runs by itself (CSS animation). */
function OnAir() {
  return (
    <section className="onair" data-onair="">
      <div className="wrap onair-in">
        <div className="onair-head"><Kicker>Never miss an episode</Kicker><h2 className="mega mega-sm onair-title">Weekends<br />on <em>NBC</em></h2></div>
        <div className="onair-ways">
          <a className="onair-way" href={NBC} target="_blank" rel="noopener"><small>On TV</small><b>NBC, weekends</b><span>Part of NBC’s “The More You Know” programming block.</span><Icon name="arrowUpRight" /></a>
          <a className="onair-way" href={NBC} target="_blank" rel="noopener"><small>Streaming</small><b>nbc.com and Peacock</b><span>The latest episodes, whenever you like.</span><Icon name="arrowUpRight" /></a>
          <a className="onair-way" href={YT} target="_blank" rel="noopener"><small>Past seasons</small><b>YouTube</b><span>Catch up on everything you missed.</span><Icon name="arrowUpRight" /></a>
        </div>
      </div>
      <div className="onair-band" aria-hidden="true" data-marquee=""><div className="onair-track">{[0, 1, 2].map((r) => BAND.map((name) => [<span key={`${r}${name}`}>{name}</span>, <b key={`${r}${name}s`}>✦</b>]))}</div></div>
      <p className="wrap onair-fact">This season, Peter kayaks Alaska’s iceberg-covered seas with NBC meteorologist Dylan Dreyer. <a className="link-arrow" href="/article/how-to-watch-mutual-of-omahas-wild-kingdom-protecting-the-wild">Where to watch<Icon name="arrow" /></a></p>
      <TornEdge cls="torn-paper" />
    </section>
  );
}

/** Behind the scenes: a picture framed like a camcorder screen that links to the vlog, and a short text. */
function BehindTheScenes({ bts, more }: { bts: Section; more: boolean }) {
  return (
    <section className="sec sec-paper bts">
      <div className="wrap bts-in">
        <a className="bts-cam" href={YT} target="_blank" rel="noopener" data-cursor="Watch" aria-label="Watch the behind-the-scenes vlog on YouTube">
          <Img src={bts.images[0]?.src || '/cdn/v3/images/heroes/rae-giraffe.jpg'} alt="" widths={[480, 800, 1200]} sizes="(min-width: 900px) 30vw, 70vw" />{' '}
          <span className="bts-ui" aria-hidden="true"><span className="vf-rec"><b></b>Rec</span><span className="bts-tc">Vlog · Dr. Rae</span><i className="vf-c vf-tl"></i><i className="vf-c vf-tr"></i><i className="vf-c vf-bl"></i><i className="vf-c vf-br"></i><span className="bts-play"><Icon name="play" /></span></span>
        </a>
        <div className="bts-copy">
          <Kicker>Behind the scenes</Kicker>
          <h2 className="h-xl" data-split="">Long hikes. <em>Sleeping with bats.</em></h2>
          <Rich html={bts.html.replace(/<p>\s*<a [^>]*>[\s\S]*?<\/a>\s*<\/p>/g, '')} data-reveal="" />
          <div className="btn-row" data-reveal=""><a className="btn btn-dark" href={YT} target="_blank" rel="noopener"><span>Watch the vlog on YouTube</span><Icon name="arrowUpRight" /></a></div>
        </div>
      </div>
      {more ? <TornEdge cls="torn-night" /> : null}
    </section>
  );
}

/** The page of the current series, Protecting the Wild: viewfinder hero, the two hosts, the journeys on a globe, where to watch, behind the scenes, more clips. */
export default function ProtectingTheWild() {
  const secs = db.pageSections('protecting_the_wild');
  // chapter 0 is the season on air; the others are Season 3 episodes that have a clip on the site
  const chapters: Chapter[] = [
    { k: 'Now airing · Season 4', title: SEASON4.title, text: SEASON4.text, href: SEASON4.href, cta: 'Watch the trailer', images: SEASON4.images, animals: SEASON4.animals, stops: SEASON4.stops },
    ...JOURNEYS.map((j: any) => ({ j, p: db.post('video', j.clip) })).filter((x) => x.p).map(({ j, p }) => ({ k: 'Season 3', title: p!.title, text: p!.description || '', href: postUrl(p!), cta: 'Watch the clip', images: [db.postImage(p!)], animals: j.animals, stops: j.stops })),
  ];
  const used = new Set(JOURNEYS.map((j: any) => j.clip));
  const more = db.posts('video').filter((p) => !used.has(p.slug) && p.slug !== 'wild-kingdom-protecting-the-wild-returns-for-season-4-on-nbc').slice(0, 12);
  const bts = secs.find((s) => /behind-the-scenes/i.test(s.heading));
  return (
    <>
      <PageMeta title="Wild Kingdom Protecting the Wild" cls="page-dark page-ptw" />
      <Viewfinder />
      <Hosts secs={secs} />
      <Journeys chapters={chapters} />
      <OnAir />
      {bts ? <BehindTheScenes bts={bts} more={more.length > 0} /> : null}
      {more.length ? (
        <section className="sec sec-night">
          <SecHead k="More from Wild Kingdom" title={<>Keep <em>watching</em></>} link={['/explore?type=video', 'All videos']} />
          <Rail label="More videos">{more.map((p) => <PostCard key={p.slug} p={p} />)}</Rail>
        </section>
      ) : null}
    </>
  );
}
