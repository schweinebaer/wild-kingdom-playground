// The cards that link to stories, episodes and animals.
import { Icon } from '../ui/Icon';
import { Img } from '../ui/Img';
import { fmtDate } from '../../lib/format';
import { epFacts, ytThumb, ytFrame, broadcast } from '../../lib/youtube';
import { STATUS, TYPE_LABEL, postUrl, epUrl } from '../../data/site';
import * as db from '../../data/content';
import type { Post, Episode, Animal } from '../../data/content';

export const StatusPill = ({ a }: { a: Animal }) => <span className={`status status-${a.status}`}>{STATUS[a.status].label}</span>;
export const relCount = (a: Animal) => { const r = db.related(a.slug); return r.posts.length + r.episodes.length; };

export function PostCard({ p, sizes = '(min-width: 1000px) 30vw, (min-width: 640px) 45vw, 88vw', cls = '' }: { p: Post; sizes?: string; cls?: string }) {
  const still = p.type === 'video' || p.type === 'podcast';   // designed YouTube stills carry their own lettering: keep them uncovered
  const meta = [still ? TYPE_LABEL[p.type] : '', fmtDate(p.date), p.type === 'article' && p.readMins ? `${p.readMins} min read` : ''].filter(Boolean).join(' · ');
  const cta = { video: 'Watch', podcast: 'Listen', gallery: 'View', article: 'Read' }[p.type];
  return (
    <a className={`card ${still ? 'card-yt ' : ''}${cls}`} href={postUrl(p)} data-cursor={cta}>
      <div className="card-media" data-vt=""><Img src={db.cardImage(p)} alt={p.heroAlt || ''} widths={[320, 640, 800, 1200]} sizes={sizes} />
        {still ? <span className="card-play"><Icon name={p.type === 'podcast' ? 'mic' : 'play'} /></span> : <span className={`chip chip-${p.type}`}>{TYPE_LABEL[p.type]}</span>}</div>{' '}
      <div className="card-body"><h3>{p.title}</h3>{meta ? <p className="meta">{meta}</p> : null}</div>
    </a>
  );
}

export function EpCard({ e, showSeason = false }: { e: Episode; showSeason?: boolean }) {
  const off = epFacts(e.yt).off;
  return (
    <a className="card card-ep" href={epUrl(e)} data-cursor={off ? 'Stand by' : 'Play'} data-title={e.title.toLowerCase()}>
      <div className="card-media" data-vt=""><Img src={ytThumb(e.yt, e.ytHd)} sizes="(min-width: 900px) 370px, 76vw" />{off ? null : <span className="card-play"><Icon name="play" /></span>}</div>{' '}
      <div className="card-body"><p className="meta">{showSeason ? e.season + ' · ' : ''}Episode {e.ep}</p><h3>{e.title}</h3></div>
    </a>
  );
}

/** An episode in the guide: a small screen with a real frame of the film, black and white where most homes still were. */
export function TvCard({ e, showSeason = false }: { e: Episode; showSeason?: boolean }) {
  const f = epFacts(e.yt), fr = ytFrame(e.yt, e.ytHd), b = broadcast(e);
  const when = f.off ? 'Please stand by' : b.short || (f.year ? String(f.year) : '');
  return (
    <a className={`card card-ep card-tv${b.bw ? ' is-bw' : ''}${f.off ? ' is-off' : ''}`} href={epUrl(e)} data-cursor={f.off ? 'Stand by' : 'Watch'} data-title={e.title.toLowerCase()}>
      <div className="card-media" data-vt=""><img src={fr.src} alt="" loading="lazy" decoding="async" style={{ '--s': fr.scale } as any} /></div>{' '}
      <div className="card-body"><p className="meta">{showSeason ? e.season + ' · ' : ''}Episode {e.ep}{when ? ` · ${when}` : ''}</p><h3>{e.title}</h3></div>
    </a>
  );
}

export function AnimalCard({ a }: { a: Animal }) {
  const n = relCount(a);
  return (
    <a className="card card-animal" href={`/animals/${a.slug}`} data-cursor="Meet" data-animal="" data-name={(a.name + ' ' + a.sci).toLowerCase()} data-cls={a.cls} data-status={a.status}>
      <div className="card-media" data-vt=""><Img src={db.animalImage(a)} alt={a.name} widths={[320, 640, 800]} sizes="(min-width: 1000px) 24vw, (min-width: 640px) 45vw, 88vw" /><StatusPill a={a} /></div>{' '}
      <div className="card-body"><h3>{a.name}</h3><p className="meta"><i>{a.sci}</i>{n ? ` · ${n} stor${n === 1 ? 'y' : 'ies'}` : ''}</p></div>
    </a>
  );
}

/** "Back from the brink": before-and-after numbers for a species that recovered under protection. */
export function ComebackRow({ a }: { a: Animal }) {
  const c = a.comeback; const L = (n: number) => Math.log10(Math.max(n, 2)); const max = L(600000);
  return (
    <a className="cb-row" href={`/animals/${a.slug}`} data-cursor="Meet" data-cb="" style={{ '--pa': `${(L(c.a.n) / max * 100).toFixed(1)}%`, '--pb': `${(L(c.b.n) / max * 100).toFixed(1)}%` } as any}>
      <span className="cb-name"><b>{a.name}</b><small>{c.unit}</small></span>{' '}
      <span className="cb-num cb-from"><b>{c.a.text}</b><small>{c.a.when}</small></span>{' '}
      <span className="cb-bar" aria-hidden="true"><i></i><u></u></span>{' '}
      <span className="cb-num cb-to"><b data-from={c.a.n} data-to={c.b.n} data-text={c.b.text}>{c.b.text}</b><small>{c.b.when}</small></span>
    </a>
  );
}
