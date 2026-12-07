import { PageMeta } from '../app/PageMeta';
import { PageHero } from '../components/sections/PageHero';
import { Icon } from '../components/ui/Icon';
import { AnimalCard } from '../components/cards/cards';
import * as db from '../data/content';
import { STATUS } from '../data/site';

/** The Animal Hub: every species profile on one page, with a search box and filter chips.
    Filtering happens in the browser (src/motion/features/animal-hub.ts reads data-hub, data-hub-q, data-hub-cls and the cards' data-name / data-cls / data-status).
    The numbers in the hero count up when they scroll into view (data-count, src/motion/features/scroll-effects.ts). */
export default function Animals() {
  const list = [...db.allAnimals()].sort((a, b) => a.name.localeCompare(b.name));
  const classes = [...new Set(list.map((a) => a.cls))];
  const letters = [...new Set(list.map((a) => a.name[0]))];
  const threatened = list.filter((a) => STATUS[a.status].i >= 2).length;
  const stories = db.episodes().length + db.posts().length;
  return (
    <>
      <PageMeta title="Animal Hub: Wildlife Facts and Conservation Status" />
      <PageHero k="The Animal Hub" title={<>Animals of the<br />Wild Kingdom</>} cls="phero-animals" image="/cdn/v3/images/heroes/cub-lions.webp"
        lede={`Facts, habitats and conservation status for ${list.length} species, with every Wild Kingdom episode, story and podcast about each one.`}>
        <dl className="stats"><div><dt data-count={list.length}>{list.length}</dt><dd>species profiles</dd></div><div><dt data-count={threatened}>{threatened}</dt><dd>listed as threatened</dd></div><div><dt data-count={stories}>{stories}</dt><dd>episodes and stories</dd></div></dl>
      </PageHero>

      <section className="sec sec-paper hub" data-hub="">
        {/* the sticky bar: search and the class chips */}
        <div className="hub-bar" data-lib-bar="">
          <div className="wrap lib-bar-in">
            <label className="lib-search"><Icon name="search" /><input type="search" placeholder="Find an animal" data-hub-q="" aria-label="Find an animal" /></label>
            <div className="chips">
              <button className="chip-btn is-on" type="button" data-hub-cls="">All</button>
              {classes.map((c) => <button key={c} className="chip-btn" type="button" data-hub-cls={c}>{c === 'Fish' ? 'Fish' : c + 's'}</button>)}
              <button className="chip-btn chip-warn" type="button" data-hub-cls="threatened">Threatened</button>
            </div>
          </div>
        </div>
        {/* A to Z on the left, the cards on the right */}
        <div className="wrap hub-layout">
          <nav className="az" aria-label="Jump to letter">{letters.map((l) => <a key={l} href={`#az-${l}`}>{l}</a>)}</nav>
          <div>
            <div className="hub-grid" data-hub-grid="">
              {list.map((a, i) => [
                i === 0 || list[i - 1].name[0] !== a.name[0] ? <span key={`az-${a.slug}`} className="az-anchor" id={`az-${a.name[0]}`}></span> : null,
                <AnimalCard key={a.slug} a={a} />,
              ])}
            </div>
            <p className="empty" data-hub-empty="" hidden>No animals match. Try another name.</p>
          </div>
        </div>
        <div className="wrap legend">
          <h2 className="h-md">How conservation status works</h2>
          <p>Each profile shows where the species sits on the IUCN Red List, the global standard for extinction risk.</p>
          <ol className="scale">{Object.entries(STATUS).map(([k, s]) => <li key={k} className={`status-${k}`}><b>{k}</b><span>{s.label}</span></li>)}</ol>
        </div>
      </section>
    </>
  );
}
