import { useLoaderData, useParams } from 'react-router';
import { PageMeta } from '../app/PageMeta';
import { Icon, iconHtml } from '../components/ui/Icon';
import { Img } from '../components/ui/Img';
import { Kicker, TornEdge, Rail, SecHead, Player, Rich, WrestleCta } from '../components/ui/bits';
import { PostCard } from '../components/cards/cards';
import { Gallery } from '../components/sections/story/Gallery';
import { HERO_SIZES } from '../lib/images';
import { fmtDate, strip, clip } from '../lib/format';
import { TYPE_LABEL, TYPE_PLURAL } from '../data/site';
import * as db from '../data/content';
import type { Post as PostData } from '../data/content';
import NotFound from './NotFound';

const LISTEN: [string, string][] = [['spotify', 'Spotify'], ['apple', 'Apple Podcasts'], ['amazon', 'Amazon Music']];
const esc = (s: string) => s.replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c] as string));

/** Other stories to read next: those about the same animals first, then the same kind of story, newest first. */
function relatedPosts(p: PostData, n = 8) {
  const mine = new Set(p.animals || []);
  const pool = db.posts().filter((x) => x !== p);
  const scored = pool.map((x) => ({ x, s: (x.animals || []).filter((a) => mine.has(a)).length * 3 + (x.type === p.type ? 1 : 0) })).sort((a, b) => b.s - a.s || a.x.order! - b.x.order!);
  return scored.slice(0, n).map((o) => o.x);
}

/** A story: article, video, podcast episode or photo gallery.
    Top: a full-bleed picture with the headline over it, or (video, podcast) a click-to-load player. Then the text, which is HTML
    from the old CMS and arrives through the route's loader (src/app/routes.tsx), an optional transcript, and related stories.
    Motion: the reading bar at the top (.progress) and the headline reveal are in src/motion/features/scroll-effects.ts,
    the gallery viewer in gallery.ts, the rails in rails.ts. */
export default function Post({ type }: { type: 'article' | 'video' | 'podcast' | 'gallery' }) {
  const { slug = '' } = useParams();
  const texts = (useLoaderData() as { body: string; transcript: string } | null) || { body: '', transcript: '' };
  const p = db.post(type, slug);
  if (!p) return <NotFound />;
  const animals = (p.animals || []).map((s) => db.animal(s)!).filter(Boolean);
  const image = db.postImage(p);
  const hasPlayer = !!p.yt && (type === 'video' || type === 'podcast');
  const meta = [TYPE_LABEL[type], fmtDate(p.date), type === 'article' && p.readMins ? `${p.readMins} min read` : '', type === 'podcast' && p.epNo ? `Episode ${p.epNo}` : ''].filter(Boolean).join(' · ');
  const links = LISTEN.filter(([k]) => (p.links || {})[k]);
  const lede = p.summary || p.description || '';
  const shots = p.gallery || [];
  // a page never ships an empty story column: fall back to the summary
  const story = texts.body || (texts.transcript || shots.length ? '' : (lede && lede !== p.title ? `<p>${esc(lede)}</p>` : ''));
  // a drop cap only suits a real opening paragraph, not a byline or an italic standfirst
  const firstP = /^\s*<p>([\s\S]*?)<\/p>/.exec(story);
  const dropcap = type === 'article' && !!firstP && strip(firstP[1]).length > 150 && !/^\s*<(em|strong|i|b)>/.test(firstP[1]) && !/^\s*By\s/.test(strip(firstP[1]));
  const transcript = texts.transcript ? `<details class="transcript" id="transcript"><summary>Read the transcript${iconHtml('chevronDown')}</summary><div>${texts.transcript}</div></details>` : '';
  return (
    <>
      <PageMeta title={p.title} cls={hasPlayer ? 'page-dark' : ''} track={animals[0]?.track} />
      <article className={`post post-${type}`}>
        <div className="progress" aria-hidden="true"></div>
        <header className={`post-hero${hasPlayer ? ' has-player' : ''}`}>
          {hasPlayer ? null : <div className="post-hero-media vt-hero"><Img src={image} alt={p.heroAlt || ''} widths={[800, 1200, 2000]} sizes={HERO_SIZES} eager /></div>}
          <div className="wrap post-hero-copy">
            <nav className="crumbs" aria-label="Breadcrumb"><a href="/explore">Explore</a><Icon name="chevron" /><a href={`/explore?type=${type}`}>{TYPE_PLURAL[type]}</a></nav>
            <Kicker>{meta}</Kicker>
            <h1 className="h-xxl" data-split="">{p.title}</h1>
            {lede && lede !== p.title && texts.body ? <p className="lede">{clip(lede, 260)}</p> : null}
            {type === 'podcast' && links.length ? <div className="listen"><span>Listen on</span>{links.map(([k, l]) => <a key={k} className="btn btn-ghost" href={p.links![k]} target="_blank" rel="noopener"><span>{l}</span><Icon name="arrowUpRight" /></a>)}</div> : null}
          </div>
          {hasPlayer ? <div className="wrap post-player"><Player yt={p.yt!} title={p.title} hd={p.ytHd} vt eager /></div> : null}
        </header>
        {hasPlayer ? null : <TornEdge cls="torn-paper torn-up" />}
        {(p.animals || []).includes('green-anaconda') || /anaconda/.test(p.slug) ? <WrestleCta /> : null}
        <div className="post-body sec-paper">
          {shots.length ? <Gallery shots={shots} /> : null}
          <div className="wrap post-cols">
            <aside className="post-aside">
              {animals.length ? <div className="in-story"><span>In this story</span>{animals.map((a) => <a key={a.slug} className="tag tag-animal" href={`/animals/${a.slug}`}><Icon name="paw" />{a.name}</a>)}</div> : null}
            </aside>
            {/* the story itself (and the transcript, folded away) is HTML from the old CMS */}
            <Rich html={story + transcript} cls={`prose${dropcap ? ' has-dropcap' : ''}`} />
          </div>
        </div>
        <section className="sec sec-paper related">
          <SecHead k="Keep exploring" title={<>More from the <em>wild</em></>} link={['/explore', 'All stories']} />
          <Rail label="Related stories">{relatedPosts(p).map((x) => <PostCard key={`${x.type}/${x.slug}`} p={x} />)}</Rail>
        </section>
      </article>
    </>
  );
}
