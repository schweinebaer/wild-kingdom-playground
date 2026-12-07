import { Icon } from '../../ui/Icon';
import { TornEdge, SecHead, JsonData } from '../../ui/bits';
import { ytFrame, epFacts } from '../../../lib/youtube';
import { epUrl } from '../../../data/site';
import * as db from '../../../data/content';

/** The rabbit-ear antenna on top of the set. */
const EARS = '<svg viewBox="0 0 200 80" aria-hidden="true"><defs><linearGradient id="chrome" x1="0" x2="1"><stop offset="0" stop-color="#8d8d89"/><stop offset=".5" stop-color="#f4f4f0"/><stop offset="1" stop-color="#7f7f7b"/></linearGradient></defs><g stroke="url(#chrome)" stroke-width="3.2" stroke-linecap="round" fill="none"><path d="M96 66 26 8"/><path d="M104 66 176 3"/></g><circle cx="26" cy="8" r="3.4" fill="#d8d8d4"/><circle cx="176" cy="3" r="3.4" fill="#d8d8d4"/><path d="M70 80c0-14 13-20 30-20s30 6 30 20Z" fill="#1c130c"/><path d="M78 76c2-8 11-12 22-12" stroke="rgba(255,255,255,.22)" stroke-width="2" fill="none"/></svg>';

/** "Tune in to the classics": a retro TV set. Seasons are on the buttons to the right, the episodes of the chosen
    season in the list, and the screen shows a real frame of the film with a burst of snow between channels.
    src/motion/features/tv-tuner.ts fills the list and changes the picture; it reads every season and episode from
    the JSON block at the end: [slug, title, episode number, frame, zoom, private on YouTube, black and white]. */
export function ClassicsTv() {
  const seasons = db.seasons();
  const first = seasons[0]?.episodes[0];
  if (!first) return null;
  const frame = ytFrame(first.yt, first.ytHd, true);
  const tvData = seasons.map((s) => ({ n: s.name, e: s.episodes.map((e) => { const f = ytFrame(e.yt, e.ytHd, true), y = epFacts(e.yt).year; return [e.slug, e.title, e.ep, f.src, f.scale, epFacts(e.yt).off ? 1 : 0, y && y < 1968 ? 1 : 0]; }) }));
  return (
    <section className="sec classics" data-classics="">
      <div className="den-wall" aria-hidden="true"></div>
      <div className="den-floor" aria-hidden="true"></div>
      <SecHead k="Classic Wild Kingdom" title={<>Tune in to the <em>classics</em></>} link={['/classic-episodes', `All ${db.episodes().length} episodes`]} />
      <div className="wrap tv-wrap" data-tv="">
        <div className="tv-stand">
          <span className="set-ears" aria-hidden="true" dangerouslySetInnerHTML={{ __html: EARS }} />
          <div className="tv">
            <div className="tv-screen">
              <a className="tv-link" data-tv-link="" href={epUrl(first)} data-cursor="Play" aria-label={`Play ${first.title}`}>
                <img data-tv-img="" src={frame.src} alt="" style={{ '--s': frame.scale } as any} />{' '}
                <canvas className="tv-static" data-tv-static="" width="160" height="120" aria-hidden="true"></canvas>{' '}
                <span className="tv-play"><Icon name="play" /></span>
              </a>
            </div>
            <div className="tv-base"><span className="tv-led"></span><span className="tv-now"><small data-tv-meta="">{first.season} · Episode {first.ep}</small><b data-tv-title="">{first.title}</b></span><span className="tv-brand">Wild Kingdom</span></div>
          </div>
          <div className="set-legs" aria-hidden="true"><i></i><i></i></div>
        </div>
        <div className="tv-side">
          <p className="tv-label">Pick a season</p>
          <div className="tv-dial" role="listbox" aria-label="Season">
            {seasons.map((s, i) => (
              <button key={s.key} type="button" role="option" aria-selected={i === 0} data-tv-season={i} title={s.name} aria-label={s.name === 'Specials' ? 'SP, Specials' : s.name}>
                {s.name === 'Specials' ? 'SP' : s.name.replace(/Season /, '').replace(/ Classics/, '')}
              </button>
            ))}
          </div>
          <ol className="tv-list" data-tv-list=""></ol>
          <button className="btn btn-ghost" type="button" data-tv-random=""><Icon name="shuffle" /><span>Surprise me</span></button>
        </div>
      </div>
      <JsonData value={tvData} data-tv-data="" />
      <TornEdge cls="torn-night" />
    </section>
  );
}
