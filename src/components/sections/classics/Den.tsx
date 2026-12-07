import { Icon } from '../../ui/Icon';
import { Kicker, TornEdge, JsonData } from '../../ui/bits';
import { epUrl } from '../../../data/site';
import type { Episode } from '../../../data/content';
import { EARS, YearMarks, yearAngle } from './parts';

/** One season on the den's dial: name, year, number of episodes, and for every episode that can be watched
    [slug, title, episode number, film frame, crop of that frame, day it aired, where it aired]. */
export type Channel = { n: string; y: number; c: number; e: [string, string, number, string, number, string, string][] };

/** The den at the top of the Classic Episodes page: a period TV set that is already on. The dial and the two arrows
    change the season, "Surprise me" spins it, the color switch turns the picture black and white.
    Markup only; the set is driven by src/motion/features/den.ts, which reads the seasons from the JSON block at the end. */
export function Den({ chans, total, seasons, first }: { chans: Channel[]; total: number; seasons: number; first: Episode }) {
  const c0 = chans[0], e0 = c0.e[0];
  return (
    <section className="den" data-den="">
      <div className="den-wall" aria-hidden="true"></div>
      <div className="den-floor" aria-hidden="true"></div>
      <div className="den-glow" aria-hidden="true"><img data-den-glow="" src={e0[3]} alt="" /></div>
      <div className="wrap den-in">
        <div className="den-copy">
          <Kicker>Classic Wild Kingdom · 1963 to 1988</Kicker>
          <h1 className="mega mega-sm" data-split="">Classic<br />episodes</h1>
          <p className="hero-lede">Premiering in 1963, Wild Kingdom remains one of the most loved wildlife programs in television history. Relive your favorite Sunday night tradition with Marlin Perkins, Jim Fowler and Peter Gros.</p>
          <div className="hero-cta">
            <a className="btn btn-primary" href={epUrl(first)} data-magnetic=""><Icon name="play" /><span>Start with episode one</span></a>
            <button className="btn btn-ghost" type="button" data-den-surprise=""><Icon name="shuffle" /><span>Surprise me</span></button>
          </div>
          <dl className="stats"><div><dt data-count={total}>{total}</dt><dd>full episodes</dd></div><div><dt data-count={seasons}>{seasons}</dt><dd>seasons</dd></div><div><dt>1963</dt><dd>first broadcast on NBC</dd></div></dl>
        </div>
        <div className="set den-set" data-den-set="" data-state="on">
          <span className="set-ears" aria-hidden="true" dangerouslySetInnerHTML={{ __html: EARS }} />
          <div className="tv set-cab">
            <div className="set-face">
              <div className="tube">
                <a className="tv-screen den-screen" href={epUrl({ slug: e0[0] })} data-den-link="" data-cursor="Watch">
                  <img className="den-pic" data-den-pic="" src={e0[3]} alt="" style={{ '--s': e0[4] } as any} fetchPriority="high" decoding="async" />{' '}
                  <canvas className="tv-static" data-den-snow="" width="160" height="120" aria-hidden="true"></canvas>{' '}
                  <span className="den-year" aria-hidden="true"><i className="tube-bloom"></i><b data-den-year="">{c0.y}</b></span>{' '}
                  <span className="den-lower"><small data-den-meta="">{c0.n} · Episode {e0[2]}</small><b data-den-title="">{e0[1]}</b><small data-den-when="">{e0[5]} · {e0[6]}</small></span>{' '}
                  <span className="sr" data-den-sr="">Watch {e0[1]}</span>
                </a>
                <p className="tube-say" data-den-say="" role="status"></p>
              </div>
              <div className="set-tuner"><b className="set-brand">Wild Kingdom</b><span className="den-chan" data-den-chan="">{c0.n} · {c0.y}</span><span className="set-left" data-den-count="">{c0.c} episodes</span></div>
            </div>
            <div className="set-panel den-panel">
              <button className="dial" type="button" data-den-dial="" aria-label="Turn the dial to the next season"><svg className="dial-ring" viewBox="0 0 100 100" aria-hidden="true"><YearMarks /></svg><span className="knob" data-den-knob="" style={{ '--a': `${yearAngle(c0.y)}deg` } as any}></span></button>
              <div className="ctl-row"><button className="kbtn kbtn-prev" type="button" data-den-step="-1" aria-label="Previous season"><Icon name="chevron" /></button><span className="ctl-label">Season</span><button className="kbtn" type="button" data-den-step="1" aria-label="Next season"><Icon name="chevron" /></button></div>
              <div className="ctl-color"><button className="ctl-switch" type="button" data-den-color="" aria-pressed="false" aria-label="Color picture"><span>B&amp;W</span><i></i><span>Color</span></button><p className="ctl-note" data-den-note=""></p></div>
              <div className="set-grille" aria-hidden="true"></div>
              <span className="ctl-power" aria-hidden="true"><i className="ctl-pilot"></i><b className="ctl-label">On</b></span>
            </div>
          </div>
          <div className="set-legs" aria-hidden="true"><i></i><i></i></div>
        </div>
      </div>
      <JsonData value={chans} data-den-data="" />
      <TornEdge cls="torn-paper" />
    </section>
  );
}
