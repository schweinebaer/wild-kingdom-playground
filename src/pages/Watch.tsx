import { useParams } from 'react-router';
import { PageMeta } from '../app/PageMeta';
import { Icon } from '../components/ui/Icon';
import { Kicker, Player } from '../components/ui/bits';
import { LivingRoom } from '../components/sections/classics/LivingRoom';
import { epUrl } from '../data/site';
import * as db from '../data/content';
import NotFound from './NotFound';

const HOST_NAMES: Record<string, string> = { MarlinPerkins: 'Marlin Perkins', JimFowler: 'Jim Fowler', PeterGros: 'Peter Gros' };

/** One classic episode. Episodes from 1963 to 1988 play on the period TV in the living room (components/sections/classics/LivingRoom.tsx);
    the recent specials keep the regular video player (click to load, src/motion/chrome.ts). */
export default function Watch() {
  const { slug = '' } = useParams();
  const e = db.episode(slug);
  if (!e) return <NotFound />;
  const season = db.seasons().find((s) => s.name === e.season)!;
  const list = season.episodes;
  const i = list.indexOf(e);
  const all = db.episodes();
  const gi = all.indexOf(e);
  const prev = all[gi - 1], next = all[gi + 1];
  const animals = (e.animals || []).map((s) => db.animal(s)!).filter(Boolean);
  const hosts = [...new Set((e.keywords || []).map((k) => HOST_NAMES[k.replace(/\s+/g, '')]).filter(Boolean))];
  const desc = e.description || `Watch the classic Wild Kingdom episode ${e.title}.`;
  const meta = <PageMeta title={`${e.title} (${e.season}, Episode ${e.ep})`} cls="page-dark" track={animals[0]?.track} />;

  if (e.season !== 'Specials') return <>{meta}<LivingRoom e={e} season={season} list={list} i={i} gi={gi} all={all} animals={animals} hosts={hosts} desc={desc} /></>;

  return (
    <>
      {meta}
      <article className="watch">
        <div className="watch-glow" aria-hidden="true"><img src={`https://i.ytimg.com/vi/${e.yt}/mqdefault.jpg`} alt="" /></div>
        <div className="wrap">
          <nav className="crumbs" aria-label="Breadcrumb"><a href="/classic-episodes">Classic Episodes</a><Icon name="chevron" /><a href={`/classic-episodes#${season.key}`}>{e.season}</a></nav>
          <div className="watch-grid">
            <div className="watch-main">
              <Player yt={e.yt} title={e.title} hd={e.ytHd} vt eager />
              <div className="watch-info">
                <Kicker>{e.season} · Episode {e.ep}</Kicker>
                <h1 className="h-xl">{e.title}</h1>
                <p className="watch-desc">{desc}</p>
                <div className="tags">
                  {hosts.map((h) => <a key={h} className="tag" href="/meet-our-hosts">{h}</a>)}
                  {animals.map((a) => <a key={a.slug} className="tag tag-animal" href={`/animals/${a.slug}`}><Icon name="paw" />{a.name}</a>)}
                </div>
                <div className="watch-nav">
                  {prev ? <a href={epUrl(prev)} rel="prev"><small>Previous</small><b>{prev.title}</b></a> : <span></span>}
                  {next ? <a href={epUrl(next)} rel="next"><small>Next up</small><b>{next.title}</b></a> : <span></span>}
                </div>
              </div>
            </div>
            <aside className="upnext" aria-label={`More from ${e.season}`}>
              <h2>{e.season}<small>{list.length} episodes</small></h2>
              <ol>{list.map((x, n) => <li key={x.slug} className={n === i ? 'is-on' : undefined}><a href={epUrl(x)} aria-current={n === i ? 'page' : undefined}><span className="upnext-thumb"><img src={`https://i.ytimg.com/vi/${x.yt}/mqdefault.jpg`} alt="" loading="lazy" decoding="async" /></span><span><small>Episode {x.ep}</small><b>{x.title}</b></span></a></li>)}</ol>
            </aside>
          </div>
        </div>
      </article>
    </>
  );
}
