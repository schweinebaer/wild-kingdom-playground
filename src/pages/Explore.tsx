import { useLayoutEffect, useRef, type MouseEvent } from 'react';
import { useLocation, useSearchParams } from 'react-router';
import { PageMeta } from '../app/PageMeta';
import { Icon } from '../components/ui/Icon';
import { Kicker, TornEdge } from '../components/ui/bits';
import { PostCard } from '../components/cards/cards';
import { jumpTo } from '../motion/core';
import { TYPE_LABEL } from '../data/site';
import * as db from '../data/content';

const PER = 18;   // stories per page
const VISIT = Math.random().toString(36).slice(2);   // changes when the site is loaded anew
const FILTERS: [string, string][] = [['', 'Everything'], ['article', 'Articles'], ['video', 'Videos'], ['podcast', 'Podcast'], ['gallery', 'Galleries']];

/** Explore: every story, video, podcast episode and gallery, with a search field and one filter chip per kind.
    What is shown comes from the address: /explore?type=video&q=wolf&page=2. The chips and "Newer" are plain links and the
    search field is a plain form (the app turns both into page changes). "More stories" adds the next 18 to the list
    that is already there and only notes the new page number in the address. */
export default function Explore() {
  const [q, setQ] = useSearchParams();
  const loc = useLocation();
  const type = TYPE_LABEL[q.get('type') || ''] ? q.get('type')! : '';
  const term = (q.get('q') || '').trim().slice(0, 80);
  const pg = Math.max(1, parseInt(q.get('page') || '1', 10) || 1);

  let list = db.posts(type || undefined);
  if (term) { const t = term.toLowerCase().split(/\s+/); list = list.filter((p) => t.every((w) => `${p.title} ${p.description} ${(p.keywords || []).join(' ')}`.toLowerCase().includes(w))); }
  const pages = Math.max(1, Math.ceil(list.length / PER));

  // "More stories" remembers (in the browser's history entry) which page the list started with, so the back button
  // returns to the same long list. Any other way of getting here, a reload included, shows just the page named in the address.
  const kept = loc.state as { visit?: string; first?: number } | null;
  const first = kept && kept.visit === VISIT && kept.first! < pg ? kept.first! : pg;
  const slice = list.slice((first - 1) * PER, pg * PER);
  const lead = first === 1 && !term && list.slice(0, PER).length > 4;   // the newest story gets the big card

  const qs = (o: { type?: string; page?: number }) => {
    const u = new URLSearchParams(); const v: Record<string, string | number> = { type, q: term, ...o };
    for (const k of Object.keys(v)) if (v[k] && !(k === 'page' && v[k] === 1)) u.set(k, String(v[k]));
    const s = u.toString(); return '/explore' + (s ? '?' + s : '');
  };
  const counts: Record<string, number> = { '': db.posts().length, article: db.posts('article').length, video: db.posts('video').length, podcast: db.posts('podcast').length, gallery: db.posts('gallery').length };

  const more = (e: MouseEvent) => {
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button) return;   // a new tab gets its own page
    e.preventDefault();
    setQ(new URLSearchParams(qs({ page: pg + 1 }).split('?')[1] || ''), { replace: true, state: { visit: VISIT, first }, preventScrollReset: true });
  };

  // the cards that "More stories" just added rise into place one after the other; a change of page by any other way starts at the top
  const grid = useRef<HTMLDivElement>(null), shown = useRef({ first, pg });
  useLayoutEffect(() => {
    const was = shown.current; shown.current = { first, pg };
    if (was.pg === pg && was.first === first) return;
    if (!(first === was.first && pg === was.pg + 1)) { jumpTo(0); return; }
    const added = [...(grid.current ? grid.current.children : [])].slice((was.pg - first + 1) * PER) as HTMLElement[];
    added.forEach((c, i) => { c.style.opacity = '0'; c.style.translate = '0 26px'; c.style.transition = `opacity .8s ${i * 50}ms, translate .8s cubic-bezier(.2,.8,.2,1) ${i * 50}ms`; });
    requestAnimationFrame(() => requestAnimationFrame(() => added.forEach((c) => { c.style.opacity = ''; c.style.translate = ''; })));
  }, [first, pg]);

  const title = (term ? `Search: ${term}` : type ? `Wild Kingdom ${TYPE_LABEL[type] === 'Gallery' ? 'Galleries' : TYPE_LABEL[type] + 's'}` : 'Wildlife Stories, Videos and Podcasts') + (pg > 1 ? `, page ${pg}` : '');
  return (
    <>
      <PageMeta title={title} />
      <section className="phero phero-flat">
        <div className="wrap phero-copy">
          <Kicker>Explore</Kicker>
          <h1 className="mega mega-sm" data-split="">{term ? <>Search<br />results</> : type ? (type === 'gallery' ? 'Galleries' : `${TYPE_LABEL[type]}s`) : <>Stories from<br />the wild</>}</h1>
          <form className="explore-search" method="get" action="/explore"><Icon name="search" /><input type="search" name="q" defaultValue={term} placeholder="Search stories, videos and podcasts" aria-label="Search" />{type ? <input type="hidden" name="type" value={type} /> : null}<button className="btn btn-primary" type="submit"><span>Search</span></button></form>
          <div className="chips">
            {FILTERS.filter(([k]) => counts[k]).map(([k, l]) => <a key={k} className={`chip-btn${k === type ? ' is-on' : ''}`} href={qs({ type: k, page: 1 })}>{l}<sup>{counts[k]}</sup></a>)}
          </div>
        </div>
        <TornEdge cls="torn-paper" />
      </section>
      <section className="sec sec-paper explore">
        <div className="wrap">
          {term ? <p className="result-count">{list.length} result{list.length === 1 ? '' : 's'} for “{term}”</p> : null}
          {slice.length
            ? <div className={`post-grid${lead ? ' has-lead' : ''}`} data-more-list="" ref={grid}>{slice.map((p, i) => <PostCard key={`${p.type}/${p.slug}`} p={p} cls={lead && i === 0 ? 'card-lead' : ''} />)}</div>
            : <p className="empty">Nothing found. Try a different search.</p>}
          {pages > 1 ? (
            <nav className="pager" aria-label="Pages">
              {pg > 1 ? <a className="btn btn-ghost-dark" rel="prev" href={qs({ page: pg - 1 })}>Newer</a> : null}
              <span>Page {pg} of {pages}</span>
              {pg < pages ? <a className="btn btn-dark" rel="next" href={qs({ page: pg + 1 })} data-more="" onClick={more}><span>More stories</span><Icon name="arrow" /></a> : null}
            </nav>
          ) : null}
        </div>
      </section>
    </>
  );
}
