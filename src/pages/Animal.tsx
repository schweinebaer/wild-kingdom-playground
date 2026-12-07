import { useParams } from 'react-router';
import { PageMeta } from '../app/PageMeta';
import NotFound from './NotFound';
import { Icon } from '../components/ui/Icon';
import { Img } from '../components/ui/Img';
import { TrackSvg } from '../components/ui/TrackSvg';
import { Kicker, TornEdge, Rail, SecHead, WrestleCta } from '../components/ui/bits';
import { PostCard, EpCard, AnimalCard, ComebackRow, StatusPill, relCount } from '../components/cards/cards';
import { HERO_SIZES } from '../lib/images';
import * as db from '../data/content';
import { STATUS } from '../data/site';

/** One animal's profile: hero, quick facts, its tracks, conservation status, field notes, everything Wild Kingdom made about it, FAQ.
    The page passes the animal's track to <PageMeta>, so the cursor leaves that animal's footprints here (src/motion/cursor.ts).
    The status meter fills when it scrolls into view (data-meter), the comeback bar grows (data-cb), both in src/motion/features/scroll-effects.ts. */
export default function Animal() {
  const { slug = '' } = useParams();
  const a = db.animal(slug);
  if (!a) return <NotFound />;
  const r = db.related(slug);
  const st = STATUS[a.status];
  const own = r.posts.length + r.episodes.length > 0;
  const family = r.groupPosts.length + r.groupEpisodes.length > 0;
  // other animals to suggest: same region first, then the ones with the most stories
  const others = db.allAnimals().filter((x) => x !== a && (x.cls === a.cls || x.region === a.region))
    .sort((x, y) => Number(y.region === a.region) - Number(x.region === a.region) || relCount(y) - relCount(x)).slice(0, 8);
  const facts = [['Habitat', a.habitat], ['Range', a.range], ['Diet', a.diet], ['Lifespan', a.lifespan], ['Size', a.size]];
  const lower = a.name.toLowerCase();
  return (
    <>
      <PageMeta title={`${a.name}: Facts, Habitat and Conservation Status`} track={a.track} />
      <article className="animal">
        <header className="phero phero-animal">
          <div className="phero-media vt-hero"><Img src={db.animalImage(a)} alt={a.name} sizes={HERO_SIZES} eager widths={[800, 1200, 2000]} /></div>
          <div className="wrap phero-copy">
            <nav className="crumbs" aria-label="Breadcrumb"><a href="/animals">Animal Hub</a><Icon name="chevron" /><span>{a.cls === 'Fish' ? 'Fish' : a.cls + 's'}</span></nav>
            <p className="kicker"><i>{a.sci}</i></p>
            <h1 className="mega mega-sm" data-split="">{a.name}</h1>
            <div className="animal-chips"><StatusPill a={a} /><span className="tag">{a.cls}</span><span className="tag">{a.region}</span></div>
          </div>
          <TornEdge cls="torn-paper" />
        </header>

        {/* intro on the left, quick facts and the tracks card on the right */}
        <section className="sec sec-paper animal-intro">
          <div className="wrap animal-cols">
            <div>
              <p className="lede lede-dark" data-reveal="">{a.intro}</p>
              <div className="bigstat" data-reveal=""><b>{a.stat.n}</b><span>{a.stat.l}</span></div>
            </div>
            <div>
              <dl className="facts" data-reveal="">
                {facts.map(([k, v]) => <div key={k}><dt>{k}</dt><dd>{v}</dd></div>)}
              </dl>
              <div className="trackcard" data-reveal="">
                <div className="trackcard-art"><TrackSvg type={a.track} cls="tk tk-1" /><TrackSvg type={a.track} cls="tk tk-2" /><TrackSvg type={a.track} cls="tk tk-3" /></div>
                <div><b>{a.track === 'water' ? 'Signs on the water' : a.track === 'snake' ? 'The trail' : 'The tracks'}</b><p>{a.trackNote || ''}</p></div>
              </div>
              {a.credit ? <p className="credit">Photo: <a href={a.credit.source} target="_blank" rel="noopener">{a.credit.author}</a>, {a.credit.license}, via Wikimedia Commons</p> : null}
            </div>
          </div>
        </section>

        {a.slug === 'green-anaconda' ? <WrestleCta /> : null}
        <section className="sec sec-forest animal-status">
          <div className="wrap">
            <Kicker>Conservation status</Kicker>
            <h2 className="h-xl" data-split="">{st.label}</h2>
            <div className="meter" style={{ '--pos': st.i } as any} data-meter="" role="img" aria-label={`IUCN Red List status: ${st.label}`}>
              <div className="meter-track"><i></i></div>
              <ol>{Object.entries(STATUS).map(([k, s]) => <li key={k} className={k === a.status ? 'is-on' : undefined}><b>{k}</b><span>{s.label}</span></li>)}</ol>
            </div>
            {a.statusNote ? <p className="status-note">{a.statusNote}</p> : null}
            {a.comeback ? <div className="cb-solo"><h3 className="h-md">The comeback in numbers</h3><div className="cb-list"><ComebackRow a={a} /></div><p className="status-note">{a.comeback.note}</p></div> : null}
          </div>
          <TornEdge cls="torn-paper" />
        </section>

        <section className="sec sec-paper notes">
          <SecHead k="Field notes" title={<>Three things to know about the <em>{lower}</em></>} />
          <ol className="wrap notes-grid">{a.facts.map((f, i) => <li key={i} data-reveal="" style={{ '--d': `${i * 90}ms` } as any}><b>{String(i + 1).padStart(2, '0')}</b><p>{f}</p></li>)}</ol>
        </section>

        {/* stories and episodes about this animal; if there are none, the ones about its family ("more about bears") */}
        {own || family ? (
          <section className="sec sec-night on-wk">
            <SecHead k="On Wild Kingdom" title={own ? <>Watch and read about the <em>{lower}</em></> : <>More about <em>{a.groupName}</em></>} />
            {r.posts.length ? <><div className="wrap sub-head"><h3 className="h-md">Stories, clips and podcasts</h3></div><Rail label="Stories">{r.posts.slice(0, 14).map((p) => <PostCard key={p.type + p.slug} p={p} />)}</Rail></> : null}
            {r.episodes.length ? <><div className="wrap sub-head"><h3 className="h-md">Classic episodes</h3></div><Rail label="Classic episodes">{r.episodes.slice(0, 16).map((e) => <EpCard key={e.slug} e={e} showSeason />)}</Rail></> : null}
            {family ? (
              <>
                <div className="wrap sub-head"><h3 className="h-md">{own ? `More about ${a.groupName}` : 'Stories, clips and classic episodes'}</h3><span className="meta">Other species in the family</span></div>
                <Rail label={`More about ${a.groupName}`}>
                  {r.groupPosts.slice(0, 10).map((p) => <PostCard key={p.type + p.slug} p={p} />)}
                  {r.groupEpisodes.slice(0, 12).map((e) => <EpCard key={e.slug} e={e} showSeason />)}
                </Rail>
              </>
            ) : null}
            <TornEdge cls="torn-paper" />
          </section>
        ) : null}

        <section className="sec sec-paper faq">
          <div className="wrap faq-cols">
            <div><Kicker>Questions</Kicker><h2 className="h-xl" data-split="">{a.name} <em>FAQ</em></h2></div>
            <div className="faq-list">{a.faq.map((f, i) => <details key={i} name="faq"><summary>{f.q}<Icon name="chevronDown" /></summary><p>{f.a}</p></details>)}</div>
          </div>
        </section>

        <section className="sec sec-paper more-animals">
          <SecHead k="Keep exploring" title={<>More <em>animals</em></>} link={['/animals', 'The whole hub']} />
          <Rail label="More animals">{others.map((x) => <AnimalCard key={x.slug} a={x} />)}</Rail>
        </section>
      </article>
    </>
  );
}
