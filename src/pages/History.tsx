import { PageMeta } from '../app/PageMeta';
import { PageHero } from '../components/sections/PageHero';
import { Img } from '../components/ui/Img';
import { TornEdge, Rail, SecHead, Player, Rich } from '../components/ui/bits';
import * as db from '../data/content';
import { timeline } from '../data/timeline';

// The photo archive: file name (in public/cdn/v3/images/history/slideshow) and caption.
const SLIDES = [
  ['marlin-perkins-black-bear', 'Marlin Perkins holds on to black bear cubs to keep them warm.'], ['marlin-perkins-helicopter', 'Marlin Perkins boards a helicopter while filming Wild Kingdom.'],
  ['marlin-perkins-chimpanzee', 'Mr. Moke, a chimpanzee, was seen in the early days of Wild Kingdom.'], ['wild-kingdoms-1963-float', "Wild Kingdom's float in the 1963 King Orange Jamboree Parade."],
  ['jim-fowler-johnny-carson', 'Jim Fowler brings a cow to "The Tonight Show Starring Johnny Carson."'], ['jim-fowler-cheetah', 'Jim Fowler gets up close while photographing a cheetah.'],
  ['marlin-perkins-anaconda', 'Marlin Perkins wrestles an anaconda in the episode "Giants of Dadanawa."'], ['jim-fowler-black-bear', 'Jim Fowler holds a pair of black bear cubs while filming Wild Kingdom.'],
  ['peter-gros-jay-leno', 'Peter Gros brings a lynx on "The Tonight Show With Jay Leno."'], ['jim-fowler-peter-gros-la-zoo', "Jim Fowler and Peter Gros at the L.A. Zoo for Wild Kingdom's Kids' Summit."],
  ['peter-gros-dr-rae-kangaroos', 'Peter Gros and Dr. Rae Wynn-Grant feed kangaroos at the Santa Barbara Zoo.'], ['dr.-rae-wynn-grant-aligator', 'Dr. Rae Wynn-Grant meets a Suwannee River alligator snapping turtle.'],
  ['peter-gros-coati-kits', 'Peter Gros encounters coati kits at Brevard Zoo during "Coati Comeback."'], ['dr.-rae-wynn-grant-texas', 'Dr. Rae Wynn-Grant participates in ocelot fieldwork in Texas.'],
];
const TILT = [-1.6, 1.2, -0.8, 1.8];   // each polaroid hangs a little crooked

/** History: a rail of archive polaroids (drag it: src/motion/features/rails.ts), a film about the series,
    and the timeline, year by year. The orange line of the timeline fills as you scroll (data-tl, data-tl-fill in
    src/motion/features/scroll-effects.ts). Timeline entries come from src/data/pages.json ("history") through src/data/timeline.ts. */
export default function History() {
  const tl = timeline();
  const vid = db.pageSections('history').find((s) => s.yt);
  return (
    <>
      <PageMeta title="Wild Kingdom History: 60 Years of Adventure and Conservation" />
      <PageHero k="Since 1963" title={<>Wild Kingdom<br />history</>} image="/cdn/v3/images/heroes/history-hero-lg.jpg" torn="torn-night"
        lede="For millions of Americans, hearing Marlin Perkins say “Welcome to Mutual of Omaha’s Wild Kingdom” was a mainstay of their Sunday night routine. See how the series has evolved over 60 years." />
      <section className="sec sec-night roll">
        <SecHead k="Photo archive" title={<>Through the <em>years</em></>} />
        <Rail label="Photo archive">
          {SLIDES.map(([f, c], i) => (
            <figure key={f} className="polaroid polaroid-lg" style={{ '--r': `${TILT[i % 4]}deg` } as any}><Img src={`/cdn/v3/images/history/slideshow/${f}.webp`} alt={c} widths={[480, 800]} sizes="(min-width: 800px) 34vw, 78vw" /><figcaption>{c}</figcaption></figure>
          ))}
        </Rail>
        {vid ? <div className="wrap split split-video"><div className="split-media"><Player yt={vid.yt!} title={vid.heading} /></div><div className="split-copy"><h2 className="h-lg" data-split="">{vid.heading}</h2><Rich html={vid.html.split('<p>0:')[0]} data-reveal="" /></div></div> : null}
        <TornEdge cls="torn-paper" />
      </section>
      <section className="sec sec-paper tl" data-tl="">
        <SecHead k="Historical timeline" title={<>Six decades, <em>year by year</em></>} />
        <div className="wrap tl-wrap">
          <div className="tl-rail" aria-hidden="true"><i data-tl-fill=""></i></div>
          <ol className="tl-list">
            {tl.map((e, i) => (
              <li key={i} className={`tl-item${i % 2 ? ' is-flip' : ''}`}>
                <div className="tl-year" data-reveal="">{e.year}</div>{' '}
                <div className="tl-card" data-reveal="">{e.image ? <div className="tl-img"><Img src={e.image} alt="" widths={[480, 800]} sizes="(min-width: 800px) 36vw, 88vw" /></div> : null}<h3 className="h-md">{e.title}</h3><Rich html={e.html} /></div>
              </li>
            ))}
          </ol>
        </div>
      </section>
    </>
  );
}
