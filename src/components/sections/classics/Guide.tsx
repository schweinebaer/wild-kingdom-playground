import { Icon } from '../../ui/Icon';
import { Rail } from '../../ui/bits';
import { TvCard } from '../../cards/cards';
import type { Season } from '../../../data/content';
import { seasonYear } from './parts';

/** The TV guide below the den: a sticky bar with search and one chip per season, then every season as a rail of episodes.
    Searching, the chips that follow the scroll and the rails are driven by src/motion/features/library.ts and rails.ts. */
export function Guide({ seasons, total, live }: { seasons: Season[]; total: number; live: number }) {
  return (
    <section className="sec sec-paper lib guide" data-lib="" id="episodes">
      <div className="lib-bar hub-bar" data-lib-bar="">
        <div className="wrap lib-bar-in">
          <label className="lib-search"><Icon name="search" /><input type="search" placeholder={`Search ${total} episodes`} data-lib-q="" aria-label="Search episodes" /></label>
          <div className="chips">
            <a className="chip-btn is-on" href="#episodes" data-lib-all="">All</a>
            {seasons.map((s) => <a key={s.key} className="chip-btn" href={`#${s.key}`} data-lib-jump="">{s.name.replace('Season ', 'S')}</a>)}
          </div>
        </div>
      </div>
      <div className="wrap guide-intro">
        <h2 className="h-xl" data-split="">Every season, <em>as it aired</em></h2>
        <p data-reveal="">With the air date wherever we know it. Most homes still watched in black and white back then, so the early seasons do too. {total - live} episodes aren’t on YouTube right now; they’re marked “Please stand by.”</p>
      </div>
      <p className="wrap lib-empty" data-lib-empty="" hidden>No episodes match that search.</p>
      <div className="wrap lib-results" data-lib-results="" hidden></div>
      <div data-lib-seasons="">
        {seasons.map((s) => {
          const y = seasonYear(s), sp = s.name === 'Specials';
          return (
            <section key={s.key} className="season guide-season" id={s.key} data-season="">
              <div className="wrap guide-head">
                <p className="guide-year">{sp ? '' : y || ''}</p>
                <div><h2 className="h-lg">{s.name}</h2><p className="guide-meta">{s.episodes.length} episode{s.episodes.length === 1 ? '' : 's'} · {sp ? 'Recent specials' : y && y <= 1971 ? 'Sundays on NBC' : 'On your local station'}</p></div>
              </div>
              <Rail label={s.name}>{s.episodes.map((e) => <TvCard key={e.slug} e={e} />)}</Rail>
            </section>
          );
        })}
      </div>
    </section>
  );
}
