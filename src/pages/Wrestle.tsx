// The anaconda game page: Marlin Perkins' best-known scene, playable in the four acts of the real clip.
// This file is the markup around the game: the stage with its title card, the displays during a round, the two end cards
// (a win leads to the calendar sign-up, a demo: nothing is sent or stored), and below the stage the real scene, field notes and more to watch.
// The game itself is in src/game: wrestle.js draws the 3D scene and makes the sounds, wrestle-sim.js holds the rules
// (the dials for how hard it is are at the top of that file), wrestle-lines.js says which seconds of the film's soundtrack are which line.
// To watch it play itself, add ?auto=clumsy, ?auto=average, ?auto=steady or ?auto=none to the address
// (…#/wrestle-the-anaconda?auto=steady); &quick=1 shortens the acts, &quit=3 lets go from act 3 on, to see the losing end.
import { useLayoutEffect, useRef } from 'react';
import { useLocation } from 'react-router';
import { PageMeta } from '../app/PageMeta';
import { Icon } from '../components/ui/Icon';
import { Kicker, Player, Rail, SecHead } from '../components/ui/bits';
import { EpCard, PostCard } from '../components/cards/cards';
import { rs } from '../lib/images';
import * as db from '../data/content';

const CAL_YEAR = new Date().getFullYear() + (new Date().getMonth() >= 8 ? 1 : 0);   // from September on, the calendar on offer is next year's
const MORE = ['marlin-perkins-top-wild-kingdom-moments', 'how-filming-wild-kingdom-has-changed-over-the-years', 'marlin-perkins-daughter-shares-excitement-for-new-series', 'celebrating-marlin-perkins-and-jim-fowlers-legacy'];

export default function Wrestle() {
  const stage = useRef<HTMLElement>(null);
  const { search } = useLocation();
  const clip = db.post('video', 'marlin-perkins-wrestles-an-anaconda');
  const full = db.episode('giants-of-dadanawa');
  const more = MORE.map((s) => db.post('article', s)).filter(Boolean);

  // Start the game when the page is on screen and stop it when the visitor leaves. The 3D library only loads here.
  // The game changes the stage by hand (shows and hides the cards, fills in the numbers), so this component must not re-render it.
  useLayoutEffect(() => {
    const el = stage.current;
    let stop: null | (() => void) = null, gone = false;
    import('../game/wrestle.js')
      .then((game) => { if (!gone && el) stop = game.mountWrestle(el, { search }); })
      .catch((err) => { console.error(err); if (el) el.classList.add('wr-nogl'); });
    return () => { gone = true; if (stop) stop(); };
  }, []);   // eslint-disable-line react-hooks/exhaustive-deps

  return (
    <>
      <PageMeta title="Wrestle the Anaconda" cls="page-dark page-wrestle" track="snake" />

      {/* The stage. data-state on it says where the game is: title, play, won, lost (the styles follow it). */}
      <section className="wr" ref={stage} data-wrestle="" data-notrack="" data-lenis-prevent="" aria-label="Game: wrestle the anaconda">
        <canvas className="wr-canvas" aria-hidden="true"></canvas>
        <div className="wr-nogl-note"><p>This little game needs 3D graphics, which this browser has switched off. The real scene is just below.</p></div>
        <div className="wr-scrim" aria-hidden="true"></div>

        {/* Title card */}
        <div className="wr-title" data-wr-title="">
          <div className="wrap">
            <Kicker>Season 6 · Episode 2 · 1968</Kicker>
            <h1 className="mega mega-sm">Wrestle the<br /><em>anaconda</em></h1>
            <p className="hero-lede">The most famous scene in Wild Kingdom history, and this time you are Marlin Perkins. Noose the head, hold on through the deep water, get the coils off, and help Stan Brock bag him.</p>
            <div className="hero-cta">
              <button className="btn wr-go" type="button" data-wr-start=""><span>Dive in</span><Icon name="arrow" /></button>
              <a className="btn btn-ghost" href="#real-scene" data-cursor="Watch"><span>Watch the real scene</span></a>
            </div>
            <p className="wr-anywhere">Or click anywhere on the scene.</p>
            <p className="wr-prize"><Icon name="gift" /><span>Bag him and the {CAL_YEAR} Wild Kingdom digital calendar is yours.</span></p>
          </div>
        </div>

        <button className="wr-play" type="button" data-wr-start="" data-wr-play="" aria-label="Dive in: start the game"><svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M8 5.1v13.8a1 1 0 0 0 1.5.86l11.400-6.900a1 1 0 0 0 0-1.720L9.500 4.240A1 1 0 0 0 8 5.100Z" /></svg><span>Dive in</span></button>

        {/* During a round: the act and its task, the coils around Marlin, tips, the ring to hold, the film's narration as captions */}
        <div className="wr-hud" data-wr-hud="" hidden>
          <div className="wr-acts">
            <span className="wr-label" data-wr-actname="">1 · The head</span>
            <b data-wr-task="">Get the noose over his head</b>
            <div className="wr-bar" aria-hidden="true"><i data-wr-fill=""></i></div>
            <ol className="wr-steps" data-wr-steps="" aria-hidden="true"><li>Head</li><li>Deep water</li><li>Coils</li><li>Bag</li></ol>
          </div>
          <div className="wr-coils" data-wr-coils="">
            <span className="wr-label">Coils around Marlin</span>
            <div aria-hidden="true"><i></i><i></i><i></i><i></i></div>
          </div>
        </div>
        <p className="wr-tip" data-wr-tip="" role="status" hidden></p>
        <svg className="wr-bandbox" aria-hidden="true"><line data-wr-band="" x1="0" y1="0" x2="0" y2="0" /></svg>
        <div className="wr-goalring" data-wr-goalring="" aria-hidden="true"><i></i><span>Bag</span></div>
        <div className="wr-ring" data-wr-ring="" aria-hidden="true"><i></i><b></b><u></u></div>
        <div className="wr-hand" data-wr-hand="" aria-hidden="true"><i></i></div>
        <p className="wr-cap" data-wr-cap="" aria-live="polite"><span data-wr-captext=""></span><small>Narration from the 1968 film</small></p>
        <div className="wr-top">
          <button className="hdr-btn" type="button" data-wr-sound="" aria-label="Sound" aria-pressed="true"><Icon name="sound" /></button>
          <button className="hdr-btn" type="button" data-wr-quit="" aria-label="Leave the game"><Icon name="close" /></button>
        </div>

        {/* A win: the field record, then the calendar sign-up */}
        <div className="wr-end wr-won" data-wr-won="" hidden>
          <div className="wr-card" role="dialog" aria-label="You bagged the anaconda">
            <div className="wr-record">
              <span className="wr-stamp" aria-hidden="true">In the<br />bag</span>
              <Kicker>Field record · 1968</Kicker>
              <h2 className="h-lg">You bagged him. <em>Marlin would be proud.</em></h2>
              <dl>
                <div><dt>Green anaconda</dt><dd data-wr-len="">17 ft 4 in</dd></div>
                <div><dt>Time in the water</dt><dd data-wr-time="">0:52</dd></div>
                <div><dt>He slipped free</dt><dd data-wr-slips="">3 times</dd></div>
                <div><dt>Field rank</dt><dd data-wr-rank="">Stan’s right hand</dd></div>
              </dl>
            </div>
            <div className="wr-actions wr-card-actions">
              <button className="btn btn-ghost-dark" type="button" data-wr-again=""><span>Wrestle again</span></button>
              <a className="link-arrow" href="#real-scene" data-wr-leave="">See how Marlin did it<Icon name="arrow" /></a>
            </div>
            <div className="wr-gift">
              <div className="wr-cal" aria-hidden="true">
                <span className="wr-cal-rings"></span>
                <img src={rs('/cdn/v3/images/heroes/cub-lions.webp', 480)} alt="" width="480" height="320" loading="lazy" />
                <span className="wr-cal-year">{CAL_YEAR}</span>
                <span className="wr-cal-name">Wild Kingdom<br />calendar</span>
                <span className="wr-cal-ok"><Icon name="check" /></span>
              </div>
              <div className="wr-gift-ask">
                <Kicker>You earned it</Kicker>
                <h3 className="h-md">Your {CAL_YEAR} Wild Kingdom digital calendar</h3>
                <p>Twelve months of wildlife for your phone and your desktop, free for everyone who gets him in the bag. Where shall we send it?</p>
                {/* A demo of the sign-up step: the game checks the address and says thanks. Nothing is sent and no address is kept. */}
                <form data-wr-gift="" noValidate>
                  <label className="sr" htmlFor="wr-email">Email address</label>
                  <div className="wr-gift-row">
                    <input id="wr-email" type="email" name="email" placeholder="Email address" required autoComplete="email" />
                    <button className="btn btn-dark" type="submit"><span>Send my calendar</span><Icon name="arrow" /></button>
                  </div>
                  <label className="wr-check"><input type="checkbox" name="stories" /><span>Also send me Wild Kingdom stories, about once a month.</span></label>
                  <p className="wr-gift-msg" data-wr-gift-msg="" role="status"></p>
                </form>
              </div>
              <div className="wr-gift-done" data-wr-gift-done="" tabIndex={-1}>
                <Kicker>On its way</Kicker>
                <h3 className="h-md">Check your inbox, wrangler.</h3>
                <p>Your calendar is on its way.</p>
                <p className="wr-small">This is a design preview: nothing was sent, and your address was not kept.</p>
              </div>
            </div>
          </div>
        </div>

        {/* A loss: "Please stand by" */}
        <div className="wr-end wr-lost" data-wr-lost="" hidden>
          <div className="wr-standby" role="dialog" aria-label="The anaconda won this round">
            <p className="wr-sb-big">Please<br />stand by</p>
            <p className="wr-sb-sub">We are experiencing reptile difficulties.</p>
            <p className="wr-sb-note"><span data-wr-how="">He had you wrapped up in the deep water.</span> Marlin was fine in 1968, and he would like a rematch. The calendar is still waiting.</p>
            <div className="wr-actions">
              <button className="btn btn-primary" type="button" data-wr-again=""><span>Try again</span><Icon name="arrow" /></button>
              <a className="btn btn-ghost" href="#real-scene" data-wr-leave=""><span>See how Marlin did it</span></a>
            </div>
          </div>
        </div>
      </section>

      {/* The real scene, with the original clip */}
      <section className="sec sec-paper wr-real" id="real-scene">
        <div className="wrap wr-real-cols">
          <div>
            <Kicker>The real scene</Kicker>
            <h2 className="h-xl" data-split="">It wasn’t Jim. <em>It was Marlin.</em></h2>
            <p className="lede lede-dark" data-reveal="">In “Giants of Dadanawa”, Season 6, Episode 2, Marlin Perkins and Stan Brock set out to capture a giant anaconda. The game follows the scene beat by beat, with the film’s own narration.</p>
            <div className="rich" data-reveal="">
              <p>Marlin gets a noose over the head, the snake drags both men off a ledge into deep water and wraps Marlin in its coils, Stan helps pull them off, and in the shallows they work him into a bag, tail first.</p>
              <p>Johnny Carson liked to joke that Jim Fowler did all the dirty work while Marlin stayed in the studio, and many people still remember the scene that way. The film says otherwise. Nobody wrestles animals on Wild Kingdom today; this snake, too, was measured for a research study and released.</p>
            </div>
            <div className="btn-row">
              {full ? <a className="btn btn-dark" href={`/classic-episodes/${full.slug}`}><span>Watch the full episode</span><Icon name="arrow" /></a> : null}
              <a className="link-arrow" href="/animals/green-anaconda">Meet the green anaconda<Icon name="arrow" /></a>
            </div>
          </div>
          {clip ? <figure className="wr-real-film" data-reveal=""><Player yt={clip.yt!} title={clip.title} hd={clip.ytHd} /><figcaption className="meta">The original scene, from the Wild Kingdom archive.</figcaption></figure> : null}
        </div>
      </section>

      <section className="sec sec-paper notes wr-notes">
        <SecHead k="Field notes" title={<>What the game gets <em>right</em></>} />
        <ol className="wrap notes-grid">
          <li data-reveal=""><b>01</b><p>The 1968 narration calls the snake “he”. Among green anacondas the giants are the females: they grow far larger than males.</p></li>
          <li data-reveal="" style={{ '--d': '90ms' } as any}><b>02</b><p>No venom, all muscle. Anacondas are constrictors: they wrap around what they catch and squeeze.</p></li>
          <li data-reveal="" style={{ '--d': '180ms' } as any}><b>03</b><p>Eyes and nostrils sit on top of the head, so an anaconda can vanish under the water and still see you. Watch for the dive.</p></li>
        </ol>
      </section>

      <section className="sec sec-paper related">
        <SecHead k="Keep exploring" title={<>More from <em>Marlin’s</em> wild kingdom</>} link={['/classic-episodes', 'All classic episodes']} />
        <Rail label="More about Marlin Perkins">
          {full ? <EpCard e={full} showSeason /> : null}
          {clip ? <PostCard p={clip} /> : null}
          {more.map((p) => <PostCard key={p!.slug} p={p!} />)}
        </Rail>
      </section>
    </>
  );
}
