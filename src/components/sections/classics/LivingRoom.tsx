import { Fragment } from 'react';
import { Icon } from '../../ui/Icon';
import { epFacts, broadcast } from '../../../lib/youtube';
import { asset, STAND_BY } from '../../../lib/images';
import { epUrl } from '../../../data/site';
import type { Episode, Season, Animal } from '../../../data/content';
import { EARS, ChannelMarks } from './parts';

// The line on the TV listing: one of four small memories, always the same one for the same episode.
const MEMORIES = [
  'Dishes are done. Homework can wait. Somebody has to turn on the set, and you’re the youngest.',
  'Pajamas on, hair still wet, school in the morning. You’ve got the good spot on the carpet.',
  'Everybody’s in the living room and it’s about to start. Go turn on the set.',
  'You get the floor, right in front of the set. The grown-ups get the couch.',
];

type Props = { e: Episode; season: Season; list: Episode[]; i: number; gi: number; all: Episode[]; animals: Animal[]; hosts: string[]; desc: string };

/** The living room around a classic episode: a period TV set that has to be turned on, warms up and then shows the film
    inside its tube, with working knobs (power, channel, color, volume, captions, "sit closer", the rabbit ears), and next
    to it the TV listing of that evening. Below: the animals, last and next week, the rest of the season.
    Markup only; the set is driven by src/motion/features/living-room.ts. What it needs to know is on the .set element
    (data-yt, data-year, data-bw, data-start …) and in the three <template> cards (pause, the end, "please stand by"). */
export function LivingRoom({ e, season, list, i, gi, all, animals, hosts, desc }: Props) {
  const b = broadcast(e);
  // the channel buttons skip the recent specials and anything that is private on YouTube
  const near = (dir: number) => { for (let k = gi + dir; k >= 0 && k < all.length; k += dir) if (all[k].season !== 'Specials' && !epFacts(all[k].yt).off) return all[k]; return null; };
  const prev = near(-1), next = near(1);
  const when = (x: Episode, word: string) => (x.season === e.season ? `${word} week` : `${word} season`);
  const memory = MEMORIES[[...e.slug].reduce((n, c) => n + c.charCodeAt(0), 0) % MEMORIES.length];
  const pause = b.year && b.year < 1978 ? `You couldn’t do this in ${b.year}.` : 'Good thing somebody’s taping this.';
  const channel = (x: Episode | null, dir: number, cls: string, label: string) => (x
    ? <a className={`kbtn ${cls}`} href={epUrl(x)} data-channel={dir} aria-label={`${label}: ${x.title}`} title={x.title}><Icon name="chevron" /></a>
    : <span className="kbtn is-dead" aria-hidden="true"></span>);
  const knob = <span className="knob" data-dial="" style={{ '--a': `${(gi % 12) * 30}deg` } as any}></span>;
  return (
    <>
      <article className="room" data-room="">
        <div className="room-wall" aria-hidden="true"></div>
        <div className="room-carpet" aria-hidden="true"></div>
        <div className="room-tvlight" aria-hidden="true">{b.off ? null : <img src={`https://i.ytimg.com/vi/${e.yt}/hq2.jpg`} alt="" />}</div>
        <nav className="crumbs" aria-label="Breadcrumb"><a href="/classic-episodes">Classic Episodes</a><Icon name="chevron" /><a href={`/classic-episodes#${season.key}`}>{e.season}</a></nav>
        <div className="set" data-set="" data-state="off" data-yt={e.yt} data-title={e.title} data-year={b.year || 1980} data-label={b.label} data-bw={b.bw ? 1 : 0} data-off={b.off ? 1 : 0} data-start={b.start} data-end={b.end} style={{ '--vw': `${b.vw}%`, '--vh': `${b.vh}%` } as any}>
          <button className="set-ears" type="button" data-ears="" title="Jiggle the rabbit ears" aria-label="Jiggle the rabbit ears" dangerouslySetInnerHTML={{ __html: EARS }} />
          <div className="tv set-cab">
            <div className="set-face">
              <div className="tube vt-hero" data-tube="">
                <div className="tv-screen">
                  {b.off ? null : <img className="tube-ghost" src={`https://i.ytimg.com/vi/${e.yt}/hq2.jpg`} alt="" fetchPriority="high" decoding="async" style={{ '--crop': b.crop } as any} />}
                  <div className="tube-video" data-video=""></div>
                  <div className="tube-warm" aria-hidden="true"></div>
                  <canvas className="tv-static" data-snow="" width="160" height="120" aria-hidden="true"></canvas>
                  <div className="tube-year" aria-hidden="true"><i className="tube-bloom"></i><small>{b.lead}</small><b data-roll="">{b.label}</b><small>{b.where}</small></div>
                  <div className="tube-collapse" aria-hidden="true"></div>
                  <div className="tube-card" data-card="" hidden></div>
                  <button className="tube-on" type="button" data-power-on="" data-cursor="Turn on"><span><Icon name="power" />Turn on the set</span></button>
                  <p className="tube-say" data-say="" role="status"></p>
                  <button className="tube-exit" type="button" data-big-exit="">Sit back</button>
                </div>
              </div>
              <div className="set-tuner">
                <b className="set-brand">Wild Kingdom</b>
                <input type="range" min="0" max="1000" defaultValue="0" step="1" data-tuner="" aria-label="Move through the episode" disabled />
                <span className="set-left" data-left=""></span>
              </div>
            </div>
            <div className="set-panel">
              <div className="ctl-channel">
                {next
                  ? <a className="dial" href={epUrl(next)} data-channel="1" tabIndex={-1} aria-hidden="true"><svg className="dial-ring" viewBox="0 0 100 100"><ChannelMarks /></svg>{knob}</a>
                  : <span className="dial"><svg className="dial-ring" viewBox="0 0 100 100" aria-hidden="true"><ChannelMarks /></svg>{knob}</span>}
                <div className="ctl-row">{channel(prev, -1, 'kbtn-prev', 'Previous channel')}<span className="ctl-label">Channel</span>{channel(next, 1, '', 'Next channel')}</div>
                <p className="ctl-note">You were the remote.</p>
              </div>
              <div className="ctl-color">
                <button className="ctl-switch" type="button" data-color="" aria-pressed={b.bw ? 'false' : 'true'} aria-label="Color picture"><span>B&amp;W</span><i></i><span>Color</span></button>
                <p className="ctl-note" data-color-note=""></p>
              </div>
              <div className="ctl-vol">
                <button className="kbtn" type="button" data-vol="-1" aria-label="Quieter" disabled>−</button>
                <span className="ctl-label">Volume</span>
                <button className="kbtn" type="button" data-vol="1" aria-label="Louder" disabled>+</button>
              </div>
              <button className="pbtn ctl-pause" type="button" data-pause="" disabled>Pause</button>
              <button className="pbtn ctl-cc" type="button" data-cc="" aria-pressed="false" disabled>Captions</button>
              <button className="pbtn ctl-big" type="button" data-big="" disabled>Sit closer</button>
              <div className="set-grille" aria-hidden="true"></div>
              <button className="ctl-power" type="button" data-power="" aria-pressed="false" aria-label="Turn on the set"><i className="ctl-pilot"></i><span className="knob"></span><b className="ctl-label">On / Off</b></button>
            </div>
          </div>
          <div className="set-legs" aria-hidden="true"><i></i><i></i></div>
          {/* the cards the tube can show; the motion code copies one of them onto the screen */}
          <template data-card-pause=""><p className="tube-card-big">{pause}</p><p className="tube-card-small">Go ahead, we’ll wait.</p><button className="tube-card-btn" type="button" data-resume="">Back to the show</button></template>
          <template data-card-end=""><p className="tube-card-big">Time for bed.</p>{next ? <><p className="tube-card-small">Next week on Wild Kingdom</p><p className="tube-card-title">{next.title}</p><a className="tube-card-btn" href={epUrl(next)} data-channel="1">Stay up for one more</a></> : null}</template>
          <template data-card-standby=""><p className="standby-big">Please stand by</p><p className="tube-card-small">We are experiencing technical difficulties. This episode isn’t available to watch right now.</p>{next ? <a className="tube-card-btn" href={epUrl(next)} data-channel="1">Try the next channel</a> : null}</template>
        </div>
        <div className="listing">
          <div className="listing-paper">
            <p className="listing-day">{b.day}</p>
            {b.date ? <p className="listing-date">{b.date}</p> : null}
            <p className="listing-net"><span className="listing-chan">{b.where}</span><span>Mutual of Omaha’s Wild Kingdom</span></p>
            <h1>{e.title}</h1>
            <p className="listing-desc">{desc}</p>
            {hosts.length ? <p className="listing-with">With {hosts.map((h, n) => <Fragment key={h}>{n ? ' and ' : ''}<a href="/meet-our-hosts">{h}</a></Fragment>)}</p> : null}
            <p className="listing-meta">{e.season}, Episode {e.ep}</p>
            {b.off
              ? <p className="listing-memory">This episode isn’t available to watch right now.</p>
              : <><p className="listing-memory">{memory}</p><a className="listing-yt" href={`https://www.youtube.com/watch?v=${e.yt}`} rel="noopener">Prefer the regular player? Watch on YouTube</a></>}
          </div>
        </div>
      </article>
      <section className="watch-more">
        <div className="wrap">
          {animals.length ? <div className="tags">{animals.map((a) => <a key={a.slug} className="tag tag-animal" href={`/animals/${a.slug}`}><Icon name="paw" />{a.name}</a>)}</div> : null}
          <div className="watch-nav">
            {prev ? <a href={epUrl(prev)} rel="prev"><small>{when(prev, 'Last')}</small><b>{prev.title}</b></a> : <span></span>}
            {next ? <a href={epUrl(next)} rel="next"><small>{when(next, 'Next')}</small><b>{next.title}</b></a> : <span></span>}
          </div>
          <aside className="upnext" aria-label={`More from ${e.season}`}>
            <h2>{e.season}<small>{list.length} episodes</small></h2>
            <ol>{list.map((x, n) => {
              const f = epFacts(x.yt), when2 = f.off ? ' · Please stand by' : f.date ? ` · ${broadcast(x).short}` : '';
              return <li key={x.slug} className={n === i ? 'is-on' : undefined}><a href={epUrl(x)} aria-current={n === i ? 'page' : undefined}><span className="upnext-thumb"><img src={f.off ? asset(STAND_BY) : `https://i.ytimg.com/vi/${x.yt}/mqdefault.jpg`} alt="" loading="lazy" decoding="async" /></span><span><small>Episode {x.ep}{when2}</small><b>{x.title}</b></span></a></li>;
            })}</ol>
          </aside>
        </div>
      </section>
    </>
  );
}
